{{ config(
    schema='mart',
    materialized='incremental',
    unique_key='ticket_use_id',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns'
) }}

with

ticket_uses_src as not materialized (
    select * from {{ ref('stg_palette__ticket_uses') }}
),

ticket_purchases_src as not materialized (
    select * from {{ ref('stg_palette__ticket_purchases') }}
),

{% if is_incremental() %}
watermark as (
    select {{ incremental_watermark() }} as max_at from {{ this }}
),

modified_ticket_purchase_ids as (
    select distinct ticket_purchase_id
    from ticket_uses_src
    where last_modified_at > (select max_at from watermark)
        and ticket_purchase_id is not null

    union

    select distinct ticket_purchase_id
    from ticket_purchases_src
    where last_modified_at > (select max_at from watermark)
        and ticket_purchase_id is not null
),
{% endif %}

scoped_ticket_uses as (
    select *
    from ticket_uses_src
    where ticket_purchase_id is not null
    {% if is_incremental() %}
        and ticket_purchase_id in (select ticket_purchase_id from modified_ticket_purchase_ids)
    {% endif %}
),

scoped_ticket_purchases as (
    select *
    from ticket_purchases_src
    where ticket_purchase_id is not null
    {% if is_incremental() %}
        and ticket_purchase_id in (select ticket_purchase_id from modified_ticket_purchase_ids)
    {% endif %}
),

ticket_purchase_last_modified as (
    select
        hospital_id,
        ticket_purchase_id,
        max(last_modified_at) as ticket_purchase_last_modified_at
    from scoped_ticket_purchases
    group by hospital_id, ticket_purchase_id
),

ticket_use_partition_last_modified as (
    select
        hospital_id,
        ticket_purchase_id,
        max(last_modified_at) as ticket_use_partition_last_modified_at
    from scoped_ticket_uses
    group by hospital_id, ticket_purchase_id
),

active_ticket_uses as (
    select
        t1.ticket_use_id,
        row_number() over (
            partition by t1.hospital_id, t1.ticket_purchase_id
            order by t1.medical_treatment_at, t1.created_at, t1.ticket_use_id
        ) as ticket_use_round
    from scoped_ticket_uses t1
    where t1.deleted_at is null
),

final as (
    select
        t1.ticket_use_id,
        t1.hospital_id,
        t1.ticket_purchase_id,
        t1.encounter_id,

        t1.medical_treatment_at,
        t1.option_ids,

        t1.created_at,
        t1.updated_at,
        t1.deleted_at,

        t2.ticket_use_round,
        t3.count as ticket_purchase_count,

        greatest(
            coalesce(t4.ticket_purchase_last_modified_at, timestamp '1900-01-01'),
            coalesce(t5.ticket_use_partition_last_modified_at, timestamp '1900-01-01')
        ) as last_modified_at
    from scoped_ticket_uses t1
    left join active_ticket_uses t2 on t1.ticket_use_id = t2.ticket_use_id
    left join scoped_ticket_purchases t3
        on t1.hospital_id = t3.hospital_id
        and t1.ticket_purchase_id = t3.ticket_purchase_id
    left join ticket_purchase_last_modified t4
        on t1.hospital_id = t4.hospital_id
        and t1.ticket_purchase_id = t4.ticket_purchase_id
    left join ticket_use_partition_last_modified t5
        on t1.hospital_id = t5.hospital_id
        and t1.ticket_purchase_id = t5.ticket_purchase_id
)

select * from final

