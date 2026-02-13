{{ config(
    schema='staging',
    indexes = [
        {'columns': ['encounter_id']},
        {'columns': ['last_modified_at']},
    ],
    materialized='incremental',
    unique_key='encounter_id',
    incremental_strategy='merge'
) }}

with

source as (

    select * from {{ source('fdw_palette_prod__public', 'encounter') }}

    {% if is_incremental() %}
        {% set max_at = run_query("select max(last_modified_at) - interval '1 hour' from " ~ this).columns[0].values()[0] %}
        where "updatedAt" > '{{ max_at }}' or "deletedAt" > '{{ max_at }}'
    {% endif %}

),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as encounter_id,

        "medicalTreatmentAt" as treatment_at,
        "isFirstDay" as is_first_visit,
        "attendDoctorId" as doctor_member_id,
        "purposeOfVisitId" as purpose_of_visit_id,
        "consultationTagIds" as tag_ids,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        greatest("updatedAt", "deletedAt") as last_modified_at
    from source
)

select * from renamed
