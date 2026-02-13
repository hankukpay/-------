{{ config( indexes = [ {'columns': ['patient_phone']} ] )}}
with

patients as (
    select * from {{ ref("stg_palette__patients_seye") }}
),

encounters as (
    select * from {{ ref('stg_palette__encounters') }}
),

existing_patients as (

    select

        distinct patient_phone

    from patients
    where exists (
        select 1
        from encounters
        where patients.patient_id = encounters.patient_id
    ) and patient_phone is not null

)

select * from existing_patients

