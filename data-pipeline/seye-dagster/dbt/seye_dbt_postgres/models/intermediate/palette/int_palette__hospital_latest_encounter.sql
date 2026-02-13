with
source as (
    select * from {{ source('fdw_palette_prod__public', 'encounter') }}
),

last_encounter as (
    select
        "hospitalId" as hospital_id,
        max("createdAt") as last_created_at,
        max("medicalTreatmentAt") as last_medical_treatment_at
    from source
    group by "hospitalId"

)

select * from last_encounter