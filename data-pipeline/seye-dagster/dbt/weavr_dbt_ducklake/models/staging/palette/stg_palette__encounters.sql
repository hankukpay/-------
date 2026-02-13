{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='encounter_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('encounter') }}
),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as encounter_id,
        "patientId" as patient_id,

        "claimType" as claim_type,
        "medicalTreatmentAt" as treatment_at,
        "isFirstDay" as is_first_visit,
        "attendDoctorId" as doctor_member_id,
        "purposeOfVisitId" as purpose_of_visit_id,
        "purposeOfVisitDetail" as purpose_of_visit_detail,
        "consultationTagIds" as tag_ids,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
)

select * from renamed
