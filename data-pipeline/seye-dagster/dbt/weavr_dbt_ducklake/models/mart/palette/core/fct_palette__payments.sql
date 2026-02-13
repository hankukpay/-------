{{ config(
    schema='mart',
    materialized='incremental',
    unique_key='payment_id',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns'
) }}

with

payments as not materialized (
    select * from {{ ref('stg_palette__payments') }}
),

payment_items as not materialized (
    select * from {{ ref('stg_palette__payment_items') }}
),

subsidy_items as not materialized (
    select * from {{ ref('stg_palette__subsidy_items') }}
),

ticket_purchases_src as not materialized (
    select * from {{ ref('stg_palette__ticket_purchases') }}
),

ticket_refunds_src as not materialized (
    select * from {{ ref('stg_palette__ticket_refunds') }}
),

vaccination_orders as not materialized (
    select * from {{ ref('stg_palette__vaccination_orders') }}
),

vaccinations as not materialized (
    select * from {{ ref('stg_palette__vaccinations') }}
),

points_src as not materialized (
    select * from {{ ref('stg_palette__points') }}
),

{% if is_incremental() %}
watermark as (
    select {{ incremental_watermark() }} as max_at from {{ this }}
),

modified_encounters as (
    select encounter_id
    from vaccination_orders
    where last_modified_at > (select max_at from watermark)
    union
    select t1.encounter_id
    from vaccination_orders t1
    inner join vaccinations t2 on t1.vaccination_id = t2.vaccination_id
    where t2.last_modified_at > (select max_at from watermark)
    union
    select encounter_id
    from ticket_purchases_src
    where last_modified_at > (select max_at from watermark)
    union
    select encounter_id
    from ticket_refunds_src
    where last_modified_at > (select max_at from watermark)
    union
    select encounter_id
    from points_src
    where last_modified_at > (select max_at from watermark)
),

modified_payments as (
    select payment_id
    from payments
    where last_modified_at > (select max_at from watermark)
    union
    select payment_id
    from payment_items
    where last_modified_at > (select max_at from watermark)
    union
    select payment_id
    from subsidy_items
    where last_modified_at > (select max_at from watermark)
    union
    select payment_id
    from payments
    where encounter_id in (select encounter_id from modified_encounters)
),
{% endif %}

vaccination_charge as (
    select
        t1.encounter_id,
        sum(t2.vaccination_charge) as vaccination_charge,
        max(greatest(t1.last_modified_at, t2.last_modified_at)) as last_modified_at

    from vaccination_orders t1
    inner join vaccinations t2 on t1.vaccination_id = t2.vaccination_id
    where t1.deleted_at is null and t2.deleted_at is null
    group by t1.encounter_id
),

ticket_purchases as (
    select
        t1.encounter_id,
        sum(t1.discount_price) as ticket_purchase,
        max(t1.last_modified_at) as last_modified_at
    from ticket_purchases_src t1
    where t1.deleted_at is null
    group by t1.encounter_id
),

ticket_refunds as (
    select
        t1.encounter_id,
        sum(t1.refund_amount) as ticket_refund,
        max(t1.last_modified_at) as last_modified_at
    from ticket_refunds_src t1
    where t1.deleted_at is null
    group by t1.encounter_id
),

points as (
    select
        t1.encounter_id,
        sum(
            case
                when t1.usage_type = 'CHARGE' then t1.price
                when t1.usage_type = 'REFUND' then t1.price * -1
                else 0
            end
        ) as point_charge_payment_amount,
        sum(
            case
                when t1.usage_type = 'CHARGE' then t1.point
                when t1.usage_type = 'REFUND' then t1.point * -1
                else 0
            end
        ) as point_charged_amount,
        sum(
            case
                when t1.usage_type = 'USE' then t1.point
                else 0
            end
        ) as point_used_amount,
        max(t1.last_modified_at) as last_modified_at
    from points_src t1
    where t1.deleted_at is null
    group by t1.encounter_id
),

subsidy as (
    select
        t1.payment_id,
        sum(t1.amount) as subsidy_amount,
        max(t1.last_modified_at) as last_modified_at
    from subsidy_items t1
    where t1.deleted_at is null
    group by t1.payment_id
),

payment_amount as (
    select
        t1.payment_id,
        sum(
            case
                when t1.type = 'CASH' then t1.amount
                when t1.type = 'CREDIT' then t1.amount
                else 0
            end
        ) as payment_amount,
        sum(
            case
                when t1.type = 'CASH' then t1.amount
                else 0
            end
        ) as patient_payment_cash_amount,
        sum(
            case
                when t1.type = 'CREDIT' then t1.amount
                else 0
            end
        ) as patient_payment_credit_amount,
        sum(
            case
                when t1.type = 'DISCOUNT' then t1.amount
                else 0
            end
        ) as discount_amount,
        sum(
            case
                when t1.type = 'PREPAYMENT' then t1.amount
                else 0
            end
        ) as prepayment_deduction,
        max(t1.last_modified_at) as last_modified_at
    from payment_items t1
    where t1.deleted_at is null
        and t1.origin_id is null
        and t1.refunded_at is null
        and t1.refunded_item_id is null
        {% if is_incremental() %}
        and t1.payment_id in (select payment_id from modified_payments)
        {% endif %}
    group by t1.payment_id
),

payment_aggregates as (
    select

        t1.payment_id,
        t1.hospital_id,
        t1.patient_id,
        t1.encounter_id,

        t1.charge_after_discount
            + coalesce(t2.vaccination_charge, 0)
            + coalesce(t3.ticket_purchase, 0)
            - coalesce(t4.ticket_refund, 0)
            + coalesce(t5.point_charge_payment_amount, 0)
            - coalesce(t5.point_used_amount, 0) as total_charge,
        t1.insurance_claim + coalesce(t2.vaccination_charge, 0) as insurer_charge,
        coalesce(t6.subsidy_amount, 0) as subsidy_charge,
        t1.patient_copay
            - coalesce(t6.subsidy_amount, 0)
            + coalesce(t3.ticket_purchase, 0)
            - coalesce(t4.ticket_refund, 0)
            + coalesce(t5.point_charge_payment_amount, 0) as patient_charge_before_point,
        t1.patient_copay
            - coalesce(t6.subsidy_amount, 0)
            + coalesce(t3.ticket_purchase, 0)
            - coalesce(t4.ticket_refund, 0)
            + coalesce(t5.point_charge_payment_amount, 0)
            - coalesce(t5.point_used_amount, 0) as patient_charge_after_point_deduction,
        coalesce(t7.payment_amount, 0) as patient_payment_amount,
        coalesce(t7.patient_payment_cash_amount, 0) as patient_payment_cash_amount,
        coalesce(t7.patient_payment_credit_amount, 0) as patient_payment_credit_amount,
        coalesce(t7.discount_amount, 0) as patient_discount_amount,
        coalesce(t7.prepayment_deduction, 0) as patient_prepayment_deduction,
        coalesce(t5.point_charge_payment_amount, 0) as point_charge_payment_amount,
        coalesce(t5.point_charged_amount, 0) as point_charged_amount,
        coalesce(t5.point_used_amount, 0) as point_used_amount,

        greatest(
            t1.last_modified_at,
            t2.last_modified_at,
            t3.last_modified_at,
            t4.last_modified_at,
            t5.last_modified_at,
            t6.last_modified_at,
            t7.last_modified_at
        ) as last_modified_at,

        t1.deleted_at

    from payments t1
    left join vaccination_charge t2 on t1.encounter_id = t2.encounter_id
    left join ticket_purchases t3 on t1.encounter_id = t3.encounter_id
    left join ticket_refunds t4 on t1.encounter_id = t4.encounter_id
    left join points t5 on t1.encounter_id = t5.encounter_id
    left join subsidy t6 on t1.payment_id = t6.payment_id
    left join payment_amount t7 on t1.payment_id = t7.payment_id

    {% if is_incremental() %}
    where t1.payment_id in (select payment_id from modified_payments)
    {% endif %}
),

final_base as (
    select
        t1.payment_id,
        t1.hospital_id,
        t1.patient_id,
        t1.encounter_id,

        t1.total_charge,
        t1.insurer_charge,
        t1.subsidy_charge,
        t1.patient_charge_before_point as patient_charge,
        t1.patient_charge_after_point_deduction as patient_charge_after_point_deduction,

        t1.patient_payment_amount,
        t1.patient_payment_cash_amount,
        t1.patient_payment_credit_amount,
        t1.patient_discount_amount,
        t1.patient_prepayment_deduction,
        t1.point_charge_payment_amount,
        t1.point_charged_amount,
        t1.point_used_amount,

        t1.patient_charge_after_point_deduction
            - t1.patient_payment_amount
            - t1.patient_discount_amount
            - t1.patient_prepayment_deduction as patient_balance,

        t1.total_charge
            - t1.patient_discount_amount
            - t1.patient_prepayment_deduction as net_revenue,

        t1.insurer_charge
            + t1.subsidy_charge
            + t1.patient_payment_amount as collected_amount,

        t1.last_modified_at,
        t1.deleted_at
    from payment_aggregates t1
),

final as (
    select
        t1.*,

        case
            when t1.patient_prepayment_deduction = 0 then 'unused'
            when t1.patient_payment_amount = 0
                and t1.point_used_amount = 0
                and t1.patient_balance <= 0 then 'full'
            else 'partial'
        end as prepayment_usage_status,

        case
            when t1.point_used_amount = 0 then 'unused'
            when t1.patient_payment_amount = 0
                and t1.patient_prepayment_deduction = 0
                and t1.patient_balance <= 0 then 'full'
            else 'partial'
        end as point_usage_status

    from final_base t1
)

select * from final
