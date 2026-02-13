{{ config(
    schema='staging',
    indexes = [
        {'columns': ['patient_id']},
        {'columns': ['last_modified_at']},
    ],
    materialized='incremental',
    unique_key='patient_id',
    incremental_strategy='merge'
) }}

with

source as (

    select * from {{ source('fdw_palette_prod__public', 'patient') }}

    {% if is_incremental() %}
        {% set max_at = run_query("select max(last_modified_at) - interval '1 hour' from " ~ this).columns[0].values()[0] %}
        where "updatedAt" > '{{ max_at }}' or "deletedAt" > '{{ max_at }}'
    {% endif %}

),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as patient_id,

        name as patient_name,
        "regNo" as patient_reg_no,
        to_date("birthDate", 'YYYYMMDD') as patient_birth_date,
        gender as patient_gender,
        "patientTagIds" as tag_ids,

        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        greatest("updatedAt", "deletedAt") as last_modified_at
    from source
)

select * from renamed