{{ config(
    schema='mart',
    indexes = [
        {'columns': ['visit_purpose_id']},
    ],
    materialized='table'
) }}

with

visit_purposes as (
    select * from {{ ref('v2_stg_palette__visit_purposes') }}
),

final as (
    select
        hospital_id,
        visit_purpose_id,
        visit_purpose_name
    from visit_purposes
)

select * from final
