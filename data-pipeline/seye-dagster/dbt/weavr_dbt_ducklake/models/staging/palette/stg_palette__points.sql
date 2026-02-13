{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='point_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('point') }}
),

renamed as (
    select
        "id" as point_id,
        "hospitalId" as hospital_id,
        "encounterId" as encounter_id,

        price,
        point,
        "usageType" as usage_type,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
)

select * from renamed
