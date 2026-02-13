{{ config(
    schema='staging',
    indexes = [
        {'columns': ['visit_purpose_id']},
    ],
    materialized='table'
) }}

with

source as (

    select * from {{ source('fdw_palette_prod__public', 'visit_purpose') }}

),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as visit_purpose_id,
        "name" as visit_purpose_name
    from source
)

select * from renamed
