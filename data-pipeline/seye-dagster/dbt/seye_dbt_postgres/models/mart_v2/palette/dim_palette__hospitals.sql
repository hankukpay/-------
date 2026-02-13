{{ config(
    schema='mart',
    indexes = [
        {'columns': ['hospital_id']},
    ],
    materialized='table'
) }}

with

hospitals as (
    select * from {{ ref('v2_stg_palette__hospitals') }}
),

final as (
    select
        hospital_id,
        name
    from hospitals
)

select * from final
