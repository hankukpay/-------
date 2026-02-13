{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='patient_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('patient') }}
),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as patient_id,

        name as patient_name,
        "regNo" as patient_reg_no,

        try_strptime("birthDate", '%Y%m%d') as patient_birth_date,

        "telNo" as patient_tel_no,
        address as patient_address,
        "addressDetail" as patient_address_detail,
        try_cast("introducerPatientId" as bigint) as introducer_patient_id,

        gender as patient_gender,
        "patientTagIds" as tag_ids,

        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
)

select * from renamed
