

with source as (

    select * from {{ source('fdw_palette_prod__public', 'interview_sent') }}

),

renamed as (

    select
        "id" as interview_sent_id,
        "interviewId" as interview_id,
        "hospitalId" as hospital_id,
        "planId" as plan_id,
        "encounterId" as encounter_id,
        "patientId" as patient_id,
        "medicalTreatmentAt" as medical_treatment_at,
        "privacyPolicyAgreedAt" as privacy_policy_agreed_at,
        "submitAt" as submit_at,
        "updatedAt" as updated_at,
        "createdAt" as created_at,
        "expiredAt" as expired_at,
        "type"

    from source

)

select * from renamed

