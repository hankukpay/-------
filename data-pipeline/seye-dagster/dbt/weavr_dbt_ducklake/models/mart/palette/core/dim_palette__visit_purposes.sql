{{ config(
    schema='mart',
    materialized='view'
) }}

with

visit_purposes as (
    select * from {{ ref("stg_palette__visit_purposes") }}
),

final as (
    select
        hospital_id,
        visit_purpose_id,
        visit_purpose_name
    from visit_purposes
)

select * from final
