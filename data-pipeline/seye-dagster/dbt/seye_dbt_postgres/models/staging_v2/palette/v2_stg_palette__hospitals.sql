{{ config(
    schema='staging',
    indexes = [
        {'columns': ['hospital_id']},
    ],
    materialized='table'
) }}

with

source as (

    select * from {{ source('fdw_palette_prod__public', 'hospital_info') }}

),

renamed as (
    select distinct on ("hospitalId")
        "hospitalId" as hospital_id,
        name

    from source
    order by "hospitalId", "appliedDate" desc
)

select * from renamed
