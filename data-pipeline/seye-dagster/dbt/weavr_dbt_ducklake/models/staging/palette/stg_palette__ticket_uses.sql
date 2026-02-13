{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='ticket_use_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('ticket_use') }}
),

renamed as (
    select
        "id" as ticket_use_id,
        "hospitalId" as hospital_id,
        "purchaseId" as ticket_purchase_id,
        "encounterId" as encounter_id,

        "medicalTreatmentAt" as medical_treatment_at,
        "optionIds" as option_ids,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
)

select * from renamed
