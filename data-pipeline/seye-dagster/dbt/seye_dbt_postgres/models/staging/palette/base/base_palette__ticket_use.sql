

with source as (

    select * from {{ source('fdw_palette_prod__public', 'ticket_use') }}

),

renamed as (

    select
        "id" as ticket_use_id,
        "hospitalId" as hospital_id,
        "purchaseId" as ticket_purchase_id,
        "encounterId" as encounter_id,
        "createdAt" as created_at_utc,
        "updatedAt" as updated_at_utc,
        "deletedAt" as deleted_at_utc,
        "medicalTreatmentAt" as medical_treatment_at_utc

    from source
    where "deletedAt" is null and "hospitalId" = 1246

)

select * from renamed

