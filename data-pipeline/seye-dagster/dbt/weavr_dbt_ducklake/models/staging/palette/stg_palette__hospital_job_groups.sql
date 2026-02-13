{{ config(
    schema='staging',
    materialized='table'
) }}

with

source as (

    select * from {{ source('palette', 'hospital_job_group') }}

),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as job_group_id,

        name as job_group_name,
        immutable as is_immutable
    from source
)

select * from renamed

