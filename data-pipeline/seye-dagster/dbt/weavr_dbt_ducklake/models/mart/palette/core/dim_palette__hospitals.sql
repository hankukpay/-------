{{ config(
    schema='mart',
    materialized='view'
) }}

with

hospitals as (
    select * from {{ ref("stg_palette__hospitals") }}
),

final as (
    select
        hospital_id,
        hospital_name,
        hospital_chief_name
    from hospitals
)

select * from final
