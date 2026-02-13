{{ config(
    schema='staging',
    indexes = [
        {'columns': ['payment_id']},
        {'columns': ['last_modified_at']},
    ],
    materialized='incremental',
    unique_key='payment_id',
    incremental_strategy='merge'
) }}

with

payments as not materialized (
    select * from {{ ref('v2_base_palette__payments') }}
),

payment_items as not materialized (
    select * from {{ ref('v2_base_palette__payment_items') }}
),

subsidy_items as not materialized (
    select * from {{ ref('v2_base_palette__subsidy_items') }}
),

base_ticket_purchases as not materialized (
    select * from {{ ref('v2_base_palette__ticket_purchases') }}
),

base_ticket_refunds as not materialized (
    select * from {{ ref('v2_base_palette__ticket_refunds') }}
),

vaccination_orders as not materialized (
    select * from {{ ref('v2_base_palette__vaccination_orders') }}
),

vaccinations as not materialized (
    select * from {{ ref('v2_base_palette__vaccinations') }}
),

base_points as not materialized (
    select * from {{ ref('v2_base_palette__points') }}
),

{% if is_incremental() %}
{% set max_at = run_query("select max(last_modified_at) - interval '1 hour' from " ~ this).columns[0].values()[0] %}
modified_encounters as (
    select encounter_id from vaccination_orders where last_modified_at > '{{ max_at }}'
    union
    select t1.encounter_id
    from vaccination_orders t1
    inner join vaccinations t2 on t1.vaccination_id = t2.vaccination_id
    where t2.last_modified_at > '{{ max_at }}'
    union
    select encounter_id from base_ticket_purchases where last_modified_at > '{{ max_at }}'
    union
    select encounter_id from base_ticket_refunds where last_modified_at > '{{ max_at }}'
    union
    select encounter_id from base_points where last_modified_at > '{{ max_at }}'
),
modified_payments as (
    select payment_id from payments where last_modified_at > '{{ max_at }}'
    union
    select payment_id from payment_items where last_modified_at > '{{ max_at }}'
    union
    select payment_id from subsidy_items where last_modified_at > '{{ max_at }}'
    union
    select payment_id from payments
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
    from base_ticket_purchases t1
    where t1.deleted_at is null
    group by t1.encounter_id
),

ticket_refunds as (
    select
        t1.encounter_id,
        sum(t1.refund_amount) as ticket_refund,
        max(t1.last_modified_at) as last_modified_at
    from base_ticket_refunds t1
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
                when t1.usage_type = 'USE' then t1.point * -1
                else 0
            end
        ) as point_charge,
        max(t1.last_modified_at) as last_modified_at
    from base_points t1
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
                when t1.type = 'DISCOUNT' then t1.amount
                else 0
            end
        ) as discount_amount,
        sum(
            case
                when t1.type = 'PREPAYMENT' then t1.amount
                else 0
            end
        ) as prepayment_deduction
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
            + coalesce(t5.point_charge, 0)                          as total_charge,
        t1.insurance_claim + coalesce(t2.vaccination_charge, 0)     as insurer_charge,
        coalesce(t6.subsidy_amount, 0)                              as subsidy_charge,
        t1.patient_copay
            - coalesce(t6.subsidy_amount, 0)
            + coalesce(t3.ticket_purchase, 0)
            - coalesce(t4.ticket_refund, 0)
            + coalesce(t5.point_charge, 0)                          as patient_charge,
        coalesce(t7.payment_amount, 0)                              as patient_payment_amount,
        coalesce(t7.discount_amount, 0)                             as patient_discount_amount,
        coalesce(t7.prepayment_deduction, 0)                        as patient_prepayment_deduction,

        t1.created_at,
        t1.updated_at,
        t1.deleted_at,
        greatest(
            t1.last_modified_at,
            t2.last_modified_at,
            t3.last_modified_at,
            t4.last_modified_at,
            t5.last_modified_at
        ) as last_modified_at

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

final as (
    select
        t1.payment_id,
        t1.hospital_id,
        t1.patient_id,
        t1.encounter_id,

        t1.total_charge,
        t1.insurer_charge,
        t1.subsidy_charge,
        t1.patient_charge,

        t1.patient_payment_amount,
        t1.patient_discount_amount,
        t1.patient_prepayment_deduction,

        t1.patient_charge
            - t1.patient_payment_amount
            - t1.patient_discount_amount
            - t1.patient_prepayment_deduction   as patient_balance,
        t1.total_charge
            - t1.patient_discount_amount
            - t1.patient_prepayment_deduction   as net_revenue,
        t1.insurer_charge
            + t1.subsidy_charge
            + t1.patient_payment_amount         as collected_amount,

        t1.created_at,
        t1.updated_at,
        t1.deleted_at,
        t1.last_modified_at
    from payment_aggregates t1
)

select * from final