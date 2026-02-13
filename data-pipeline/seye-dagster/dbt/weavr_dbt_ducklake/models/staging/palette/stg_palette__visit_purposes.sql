{{ config(
    schema='staging',
    materialized='table'
) }}

with

source as (

    select * from {{ source('palette', 'visit_purpose') }}

),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as visit_purpose_id,
        "name" as visit_purpose_name
    from source
)

select * from renamed
