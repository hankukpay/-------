{{ config(
    indexes = [
        {'columns': ['patient_id']},
        {'columns': ['updated_at']},
    ],
    materialized='incremental',
    unique_key='patient_id',
    incremental_strategy='merge',
    full_refresh=false
) }}

with

base_patients as (
    select * from {{ ref('base_palette__patient') }}

    {% if is_incremental() %}
        where "updated_at" > (select max("updated_at") from {{ this }}) - interval '1 day'
    {% endif %}
),

final as (

    select

        patient_id,
        hospital_id,
        patient_phone,
        patient_name,
        patient_type,
        patient_birth_date,
        patient_address,
        patient_address_detail,
        patient_zip_code,
        patient_gender,
        introducer_patient_id,
        patient_tag_ids,
        updated_at,
        deleted_at

    from base_patients
    where deleted_at is null
      and hospital_id = '1246'

)

select * from final

