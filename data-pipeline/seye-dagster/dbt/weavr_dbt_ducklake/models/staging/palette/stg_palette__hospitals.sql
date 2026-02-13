{{ config(
    schema='staging',
    materialized='table'
) }}

with

source as (

    select * from {{ source('palette', 'hospital_info') }}

),

renamed as (
    select distinct on ("hospitalId")
        "hospitalId" as hospital_id,
        name as hospital_name,
        "hospitalChiefName" as hospital_chief_name

    from source
    order by "hospitalId", "appliedDate" desc
)

select * from renamed
