{% set max_at = get_watermark_value() %}
{% set min_ts = "timestamp '1900-01-01'" %}
{% set max_ts = "timestamp '9999-12-31'" %}

{{ config(
    schema='mart',
    materialized='incremental',
    unique_key='work_item_sk',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns'
) }}

with

orders_for_work_items as (
    select
        hospital_id,
        order_id,
        encounter_id,
        patient_id,
        deleted_at as order_deleted_at,
        last_modified_at as order_last_modified_at
    from {{ ref('dim_palette__orders') }}
),

encounter_to_dos_for_work_items as (
    select
        hospital_id,
        encounter_to_do_id,
        patient_id,
        encounter_id,
        order_id,
        deleted_at as encounter_to_do_deleted_at,
        last_modified_at as encounter_to_do_last_modified_at
    from {{ ref('dim_palette__encounter_to_dos') }}
),

ticket_purchases_for_work_items as (
    select
        hospital_id,
        ticket_purchase_id,
        encounter_id,
        patient_id,
        deleted_at as ticket_deleted_at,
        last_modified_at as ticket_last_modified_at
    from {{ ref('stg_palette__ticket_purchases') }}
),

ticket_refunds_for_work_items as (
    select
        hospital_id,
        ticket_refund_id,
        ticket_purchase_id,
        encounter_id,
        patient_id,
        refund_amount,
        deleted_at as ticket_deleted_at,
        last_modified_at as ticket_last_modified_at
    from {{ ref('stg_palette__ticket_refunds') }}
),

{% if is_incremental() and max_at is not none %}
encounters_for_incremental as (
    select
        hospital_id,
        encounter_id,
        patient_id,
        last_modified_at as encounter_last_modified_at
    from {{ ref('dim_palette__encounters') }}
),

patients_for_incremental as (
    select
        hospital_id,
        patient_id,
        last_modified_at as patient_last_modified_at
    from {{ ref('dim_palette__patients') }}
),

payments_for_incremental as (
    select
        hospital_id,
        encounter_id,
        last_modified_at as payment_last_modified_at
    from {{ ref('fct_palette__payments') }}
),

ticket_uses_for_incremental as (
    select
        hospital_id,
        encounter_id,
        last_modified_at as ticket_use_last_modified_at
    from {{ ref('fct_palette__ticket_uses') }}
),

modified_order_ids_from_orders as (
    select distinct order_id
    from {{ ref('dim_palette__orders') }}
    where last_modified_at > '{{ max_at }}'
        and order_id is not null
),

modified_patient_ids as (
    select distinct patient_id
    from patients_for_incremental
    where patient_last_modified_at > '{{ max_at }}'
        and patient_id is not null
),

modified_encounter_ids as (
    select distinct encounter_id
    from encounters_for_incremental
    where encounter_last_modified_at > '{{ max_at }}'
        and encounter_id is not null

    union

    select distinct encounter_id
    from encounters_for_incremental
    where patient_id in (select patient_id from modified_patient_ids)
        and encounter_id is not null

    union

    select distinct encounter_id
    from payments_for_incremental
    where payment_last_modified_at > '{{ max_at }}'
        and encounter_id is not null

    union

    select distinct encounter_id
    from ticket_uses_for_incremental
    where ticket_use_last_modified_at > '{{ max_at }}'
        and encounter_id is not null
),

ticket_purchase_ids_for_work_items as (
    select distinct ticket_purchase_id
    from ticket_purchases_for_work_items
    where ticket_last_modified_at > '{{ max_at }}'
        and ticket_purchase_id is not null

    union

    select distinct ticket_purchase_id
    from ticket_purchases_for_work_items
    where encounter_id in (select encounter_id from modified_encounter_ids)
        and ticket_purchase_id is not null

    union

    select distinct ticket_purchase_id
    from ticket_purchases_for_work_items
    where patient_id in (select patient_id from modified_patient_ids)
        and ticket_purchase_id is not null
),

ticket_refund_ids_for_work_items as (
    select distinct ticket_refund_id
    from ticket_refunds_for_work_items
    where ticket_last_modified_at > '{{ max_at }}'
        and ticket_refund_id is not null

    union

    select distinct ticket_refund_id
    from ticket_refunds_for_work_items
    where encounter_id in (select encounter_id from modified_encounter_ids)
        and ticket_refund_id is not null

    union

    select distinct ticket_refund_id
    from ticket_refunds_for_work_items
    where patient_id in (select patient_id from modified_patient_ids)
        and ticket_refund_id is not null
),

filtered_ticket_purchases_for_work_items as (
    select *
    from ticket_purchases_for_work_items
    where ticket_purchase_id in (
        select ticket_purchase_id from ticket_purchase_ids_for_work_items
    )
),

filtered_ticket_refunds_for_work_items as (
    select *
    from ticket_refunds_for_work_items
    where ticket_refund_id in (
        select ticket_refund_id from ticket_refund_ids_for_work_items
    )
),

order_ids_for_work_items as (
    select order_id
    from modified_order_ids_from_orders

    union

    select distinct order_id
    from {{ ref('dim_palette__encounter_to_dos') }}
    where last_modified_at > '{{ max_at }}'
        and order_id is not null

    union

    select distinct order_id
    from {{ ref('dim_palette__orders') }}
    where encounter_id in (select encounter_id from modified_encounter_ids)
        and order_id is not null

    union

    select distinct order_id
    from {{ ref('dim_palette__encounter_to_dos') }}
    where encounter_id in (select encounter_id from modified_encounter_ids)
        and order_id is not null
),

encounter_to_do_ids_for_work_items as (
    select distinct encounter_to_do_id
    from {{ ref('dim_palette__encounter_to_dos') }}
    where last_modified_at > '{{ max_at }}'
        and encounter_to_do_id is not null

    union

    select distinct encounter_to_do_id
    from {{ ref('dim_palette__encounter_to_dos') }}
    where order_id in (select order_id from order_ids_for_work_items)
        and encounter_to_do_id is not null

    union

    select distinct encounter_to_do_id
    from {{ ref('dim_palette__encounter_to_dos') }}
    where encounter_id in (select encounter_id from modified_encounter_ids)
        and encounter_to_do_id is not null
),

filtered_orders_for_work_items as (
    select *
    from orders_for_work_items
    where order_id in (select order_id from order_ids_for_work_items)
),

filtered_encounter_to_dos_for_work_items as (
    select *
    from encounter_to_dos_for_work_items
    where encounter_to_do_id in (
        select encounter_to_do_id from encounter_to_do_ids_for_work_items
    )
),
{% else %}
filtered_orders_for_work_items as (
    select * from orders_for_work_items
),

filtered_encounter_to_dos_for_work_items as (
    select * from encounter_to_dos_for_work_items
),

filtered_ticket_purchases_for_work_items as (
    select * from ticket_purchases_for_work_items
),

filtered_ticket_refunds_for_work_items as (
    select * from ticket_refunds_for_work_items
),
{% endif %}

work_items_joined as (
    select
        coalesce(o.hospital_id, t.hospital_id) as hospital_id,
        coalesce(o.order_id, t.order_id) as order_id,
        t.encounter_to_do_id,
        coalesce(o.encounter_id, t.encounter_id) as encounter_id,
        coalesce(t.patient_id, o.patient_id) as patient_id,
        o.order_deleted_at,
        case
            when coalesce(o.order_id, t.order_id) is not null then o.order_deleted_at
            when t.encounter_to_do_id is not null then t.encounter_to_do_deleted_at
            else null
        end as work_item_deleted_at,

        case
            when coalesce(o.order_id, t.order_id) is not null then 'order'
            when t.encounter_to_do_id is not null then 'encounter_to_do'
            else null
        end as work_item_type,
        coalesce(coalesce(o.order_id, t.order_id), t.encounter_to_do_id) as work_item_id,

        greatest(
            coalesce(o.order_last_modified_at, {{ min_ts }}),
            coalesce(t.encounter_to_do_last_modified_at, {{ min_ts }})
        ) as work_item_last_modified_at

    from filtered_orders_for_work_items o
    full outer join filtered_encounter_to_dos_for_work_items t
        on o.hospital_id = t.hospital_id
        and o.order_id = t.order_id
),

filtered_work_items as (
    select
        {{ dbt_utils.generate_surrogate_key([
            'hospital_id',
            'work_item_type',
            'work_item_id'
        ]) }} as work_item_sk,

        hospital_id,
        work_item_type,
        work_item_id,

        order_id,
        encounter_to_do_id,
        cast(null as bigint) as ticket_purchase_id,
        cast(null as bigint) as ticket_refund_amount,
        cast(null as bigint) as ticket_refund_id,

        patient_id,
        encounter_id,
        order_deleted_at,
        work_item_deleted_at,

        work_item_last_modified_at

    from work_items_joined
    where work_item_id is not null

    union all

    select
        {{ dbt_utils.generate_surrogate_key([
            'hospital_id',
            "'ticket_purchase'",
            'ticket_purchase_id'
        ]) }} as work_item_sk,

        hospital_id,
        'ticket_purchase' as work_item_type,
        ticket_purchase_id as work_item_id,

        cast(null as bigint) as order_id,
        cast(null as bigint) as encounter_to_do_id,
        ticket_purchase_id,
        cast(null as bigint) as ticket_refund_amount,
        cast(null as bigint) as ticket_refund_id,

        patient_id,
        encounter_id,
        ticket_deleted_at as order_deleted_at,
        ticket_deleted_at as work_item_deleted_at,

        ticket_last_modified_at as work_item_last_modified_at

    from filtered_ticket_purchases_for_work_items
    where ticket_purchase_id is not null

    union all

    select
        {{ dbt_utils.generate_surrogate_key([
            'hospital_id',
            "'ticket_refund'",
            'ticket_refund_id'
        ]) }} as work_item_sk,

        hospital_id,
        'ticket_refund' as work_item_type,
        ticket_refund_id as work_item_id,

        cast(null as bigint) as order_id,
        cast(null as bigint) as encounter_to_do_id,
        ticket_purchase_id,
        refund_amount as ticket_refund_amount,
        ticket_refund_id,

        patient_id,
        encounter_id,
        ticket_deleted_at as order_deleted_at,
        ticket_deleted_at as work_item_deleted_at,

        ticket_last_modified_at as work_item_last_modified_at

    from filtered_ticket_refunds_for_work_items
    where ticket_refund_id is not null
),

final as (
    select
        wi.work_item_sk,
        wi.hospital_id,
        wi.work_item_type,
        wi.work_item_id,
        wi.order_id,
        wi.encounter_to_do_id,
        wi.ticket_purchase_id,
        case
            when wi.work_item_type = 'order' then o.ticket_use_id
            else null
        end as ticket_use_id,
        case
            when wi.work_item_type = 'order' then tu.ticket_purchase_id
            else null
        end as ticket_purchase_id_used,
        case
            when wi.work_item_type = 'order' then tu.ticket_use_round
            else null
        end as ticket_use_round,
        case
            when wi.work_item_type = 'ticket_purchase' then tp.count
            when wi.work_item_type = 'ticket_refund' then tp.count
            when wi.work_item_type = 'order' then tu.ticket_purchase_count
            else null
        end as ticket_purchase_count,
        wi.ticket_refund_amount,
        coalesce(wi.patient_id, e.patient_id) as patient_id,
        wi.encounter_id,

        p.patient_name,
        p.patient_tel_no,
        p.patient_address,
        p.patient_address_detail,
        p.introducer_patient_id,
        p.introducer_patient_name,

        e.claim_type,
        e.treatment_at,
        e.doctor_member_id,
        e.doctor_name,
        e.purpose_of_visit_id,
        vp.visit_purpose_name,
        e.purpose_of_visit_detail,
        e.is_first_visit,

        pay.prepayment_usage_status,
        pay.point_usage_status,

        case
            when wi.work_item_type = 'order' then
                case
                    when o.order_id is null then null
                    when o.coupon_applied_id is not null then true
                    else false
                end
            when wi.work_item_type = 'ticket_purchase' then
                case
                    when tp.ticket_purchase_id is null then null
                    when tp.coupon_applied_id is not null then true
                    else false
                end
            else null
        end as is_coupon_used,
        case
            when wi.order_id is null then null
            when o.order_id is null then null
            when o.ticket_use_id is not null then true
            else false
        end as is_ticket_used,

        'https://app.pltt.cloud/main/'
            || wi.hospital_id
            || '/diagnosis/chart?e='
            || wi.encounter_id as chart_url,

        case
            when wi.work_item_type = 'order' then o.code
            when wi.work_item_type = 'ticket_purchase' then tp.ticket_code
            when wi.work_item_type = 'ticket_refund' then tr.ticket_code
            else null
        end as code,
        case
            when wi.work_item_type = 'order' then o.name
            when wi.work_item_type = 'ticket_purchase' then tp.ticket_name
            when wi.work_item_type = 'ticket_refund' then tr.ticket_name
            else null
        end as name_ko,
        case
            when wi.work_item_type = 'order' then o.is_taxable
            when wi.work_item_type = 'ticket_purchase' then tp.is_taxable
            when wi.work_item_type = 'ticket_refund' then tr.is_taxable
            else null
        end as is_taxable,
        o.is_in_hospital,
        case
            when wi.work_item_type = 'order' then o.original_total_charge
            when wi.work_item_type = 'ticket_purchase' then tp.price
            else null
        end as order_original_total_charge,
        case
            when wi.work_item_type = 'order' then o.total_charge
            when wi.work_item_type = 'ticket_purchase' then tp.discount_price
            else null
        end as order_total_charge,

        etd.memo,
        etd.start_at,
        etd.end_at,

        coalesce(
            etd.member_names_by_job_group,
            map()
        ) as member_names_by_job_group,
        coalesce(
            etd.member_names_by_department,
            map()
        ) as member_names_by_department,

        coalesce(
            e.tag_fulls_by_top_level_map,
            map()
        ) as encounter_tag_fulls_by_top_level,
        coalesce(
            p.tag_fulls_by_top_level_map,
            map()
        ) as patient_tag_fulls_by_top_level,

        greatest(
            coalesce(wi.work_item_last_modified_at, {{ min_ts }}),
            coalesce(e.last_modified_at, {{ min_ts }}),
            coalesce(p.last_modified_at, {{ min_ts }}),
            coalesce(pay.last_modified_at, {{ min_ts }}),
            coalesce(tu.last_modified_at, {{ min_ts }})
        ) as last_modified_at,

        nullif(
            least(
                coalesce(wi.work_item_deleted_at, {{ max_ts }}),
                coalesce(e.deleted_at, {{ max_ts }}),
                coalesce(p.deleted_at, {{ max_ts }})
            ),
            {{ max_ts }}
        ) as deleted_at,

        wi.order_deleted_at,
        e.deleted_at as encounter_deleted_at,
        p.deleted_at as patient_deleted_at

    from filtered_work_items wi
    left join {{ ref('dim_palette__orders') }} o
        on wi.hospital_id = o.hospital_id
        and wi.order_id = o.order_id
    left join {{ ref('fct_palette__ticket_uses') }} tu
        on wi.hospital_id = tu.hospital_id
        and o.ticket_use_id = tu.ticket_use_id
    left join {{ ref('stg_palette__ticket_purchases') }} tp
        on wi.hospital_id = tp.hospital_id
        and wi.ticket_purchase_id = tp.ticket_purchase_id
    left join {{ ref('stg_palette__ticket_refunds') }} tr
        on wi.hospital_id = tr.hospital_id
        and wi.ticket_refund_id = tr.ticket_refund_id
    left join {{ ref('dim_palette__encounter_to_dos') }} etd
        on wi.hospital_id = etd.hospital_id
        and wi.encounter_to_do_id = etd.encounter_to_do_id
        and etd.deleted_at is null
    left join {{ ref('dim_palette__encounters') }} e
        on wi.hospital_id = e.hospital_id
        and wi.encounter_id = e.encounter_id
    left join {{ ref('dim_palette__patients') }} p
        on wi.hospital_id = p.hospital_id
        and coalesce(wi.patient_id, e.patient_id) = p.patient_id
    left join {{ ref('fct_palette__payments') }} pay
        on wi.hospital_id = pay.hospital_id
        and wi.encounter_id = pay.encounter_id
    left join {{ ref('dim_palette__visit_purposes') }} vp
        on wi.hospital_id = vp.hospital_id
        and e.purpose_of_visit_id = vp.visit_purpose_id
)

select * from final
order by hospital_id, treatment_at
