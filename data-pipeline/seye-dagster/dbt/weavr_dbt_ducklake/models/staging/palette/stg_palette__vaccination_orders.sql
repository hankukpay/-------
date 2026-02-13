{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='vaccination_order_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('vaccination_order') }}
),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as vaccination_order_id,
        "encounterId" as encounter_id,
        "vaccinationId" as vaccination_id,
        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
)

select * from renamed
