{% set max_at = get_watermark_value() %}

{{ config(
    schema='mart',
    materialized='incremental',
    unique_key='order_id',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns'
) }}

with

orders_source as not materialized (
    select * from {{ ref('stg_palette__orders') }}
),

order_price_details as not materialized (
    select
        hospital_id,
        order_id,
        total_charge,
        original_total_charge,
        last_modified_at as price_detail_last_modified_at
    from {{ ref('stg_palette__price_detail_papers') }}
    where order_id_system = 'order_v2'
),

{% if is_incremental() and max_at is not none %}
-- note: affected_order_ids는 "현재 stg에 존재하는 row" 기준으로만 계산됩니다.
-- 그래서 price_detail_paper 업데이트로 특정 order가 json에서 빠져
-- `stg_palette__price_detail_papers`에서 해당 (hospital_id, order_id) row가 사라지는 경우,
-- order_v2(order_v2.last_modified_at)까지 같이 갱신되지 않으면 이 모델의 incremental 대상에 잡히지 않아
-- materialize된 dim 테이블에 기존 total_charge/original_total_charge가 stale하게 남을 수 있습니다.
-- 현재 로직은 "가격(=price_detail) 변경 시 order_v2도 함께 업데이트된다"는 전제에 기대고 있습니다.
affected_order_ids as (
    select order_id
    from orders_source
    where last_modified_at > '{{ max_at }}'
        and order_id is not null

    union

    select order_id
    from order_price_details
    where price_detail_last_modified_at > '{{ max_at }}'
        and order_id is not null
),

orders as (
    select *
    from orders_source
    where order_id in (select order_id from affected_order_ids)
),
{% else %}
orders as (
    select * from orders_source
),
{% endif %}

final as (
    select
        o.hospital_id,
        o.order_id,
        o.encounter_id,
        o.patient_id,
        o.code,
        o.name,
        o.is_taxable,
        o.is_in_hospital,
        o.ticket_use_id,
        o.coupon_applied_id,
        o.package_option_id,
        opd.total_charge,
        opd.original_total_charge,
        o.created_at,
        o.updated_at,
        o.deleted_at,
        greatest(
            coalesce(o.last_modified_at, timestamp '1900-01-01'),
            coalesce(opd.price_detail_last_modified_at, timestamp '1900-01-01')
        ) as last_modified_at
    from orders o
    left join order_price_details opd
        on o.hospital_id = opd.hospital_id
        and o.order_id = opd.order_id
)

select * from final
