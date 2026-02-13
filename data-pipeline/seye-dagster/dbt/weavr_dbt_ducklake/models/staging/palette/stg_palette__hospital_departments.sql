{{ config(
    schema='staging',
    materialized='table'
) }}

with

source as (

    select * from {{ source('palette', 'hospital_department') }}

),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as department_id,

        name as department_name,
        immutable as is_immutable
    from source
)

select * from renamed

