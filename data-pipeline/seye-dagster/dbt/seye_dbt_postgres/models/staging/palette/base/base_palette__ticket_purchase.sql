

with source as (

    select * from {{ source('fdw_palette_prod__public', 'ticket_purchase') }}

),

renamed as (

    select
        "id" as ticket_purchase_id,
        "hospitalId" as hospital_id,
        "patientId" as patient_id,
        "encounterId" as encounter_id,
        "ticketId" as ticket_id,
        "ticketName" as ticket_name,
        "count" as ticket_count,
        "price",
        "isTaxable",
        "expiredAt",
        "createdAt" as created_at_utc,
        "updatedAt",
        "deletedAt",
        "discountPrice" as discount_price,
        "couponAppliedId",
        "medicalTreatmentAt" as medical_treatment_at_utc

    from source
    where "hospitalId" = '1246'
        and "deletedAt" is null

)

select * from renamed

