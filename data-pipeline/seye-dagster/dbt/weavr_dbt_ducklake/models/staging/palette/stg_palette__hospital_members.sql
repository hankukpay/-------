{{ config(
    schema='staging',
    materialized='table'
) }}

with

source as (

    select * from {{ source('palette', 'hospital_member') }}

),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as hospital_member_id,
        "userId" as palette_user_id,
        "departmentId" as department_id,
        "jobGroupId" as job_group_id
    from source
)

select * from renamed
