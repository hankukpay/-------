{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='plan_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('plan') }}
),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as plan_id,
        "encounterId" as encounter_id,

        "startAt" as appointment_at,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
    where "originId" is null
)

select * from renamed
