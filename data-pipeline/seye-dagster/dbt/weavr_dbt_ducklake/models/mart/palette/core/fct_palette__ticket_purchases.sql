{{ config(
    schema='mart',
    materialized='incremental',
    unique_key='ticket_purchase_id',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns'
) }}

with

ticket_purchases as not materialized (
    select * from {{ ref('stg_palette__ticket_purchases') }}
),

ticket_refunds as not materialized (
    select * from {{ ref('stg_palette__ticket_refunds') }}
),

ticket_uses as not materialized (
    select * from {{ ref('stg_palette__ticket_uses') }}
),

{% if is_incremental() %}
watermark as (
    select {{ incremental_watermark() }} as max_at from {{ this }}
),

modified_ticket_purchase_ids as (
    select distinct ticket_purchase_id
    from ticket_purchases
    where last_modified_at > (select max_at from watermark)
        and ticket_purchase_id is not null

    union

    select distinct ticket_purchase_id
    from ticket_refunds
    where last_modified_at > (select max_at from watermark)
        and ticket_purchase_id is not null

    union

    select distinct ticket_purchase_id
    from ticket_uses
    where last_modified_at > (select max_at from watermark)
        and ticket_purchase_id is not null
),
{% endif %}

scoped_ticket_purchases as (
    select *
    from ticket_purchases
    {% if is_incremental() %}
    where ticket_purchase_id in (select ticket_purchase_id from modified_ticket_purchase_ids)
    {% endif %}
),

scoped_ticket_uses as (
    select *
    from ticket_uses
    {% if is_incremental() %}
    where ticket_purchase_id in (select ticket_purchase_id from modified_ticket_purchase_ids)
    {% endif %}
),

ticket_use_aggregates as (
    select
        hospital_id,
        ticket_purchase_id,
        count(*) filter (where deleted_at is null) as used_count,
        max(last_modified_at) as last_modified_at
    from scoped_ticket_uses
    where ticket_purchase_id is not null
    group by hospital_id, ticket_purchase_id
),

scoped_ticket_refunds as (
    select *
    from ticket_refunds
    where deleted_at is null
    {% if is_incremental() %}
        and ticket_purchase_id in (select ticket_purchase_id from modified_ticket_purchase_ids)
    {% endif %}
),

ticket_refund_aggregates as (
    select
        hospital_id,
        ticket_purchase_id,
        sum(refund_amount) as refund_amount,
        max(refunded_at) as refunded_at,
        max(last_modified_at) as last_modified_at
    from scoped_ticket_refunds
    where ticket_purchase_id is not null
    group by hospital_id, ticket_purchase_id
),

final as (
    select
        p.ticket_purchase_id,
        p.hospital_id,
        p.patient_id,
        p.encounter_id,
        p.ticket_id,

        p.ticket_code,
        p.ticket_name,

        p.count as ticket_purchase_count,
        p.price,
        p.discount_price,
        p.coupon_applied_id,
        p.expired_at,
        p.ticket_refund_id,

        coalesce(u.used_count, 0) as used_count,
        case
            when p.count is null then null
            else greatest(0, p.count - coalesce(u.used_count, 0))
        end as remaining_count,

        coalesce(r.refund_amount, 0) as refund_amount,
        r.refunded_at,

        greatest(
            p.last_modified_at,
            u.last_modified_at,
            r.last_modified_at
        ) as last_modified_at,

        p.deleted_at
    from scoped_ticket_purchases p
    left join ticket_use_aggregates u
        on p.hospital_id = u.hospital_id
        and p.ticket_purchase_id = u.ticket_purchase_id
    left join ticket_refund_aggregates r
        on p.hospital_id = r.hospital_id
        and p.ticket_purchase_id = r.ticket_purchase_id
)

select * from final

