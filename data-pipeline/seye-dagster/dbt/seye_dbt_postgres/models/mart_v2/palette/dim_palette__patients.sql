{{ config(
    schema='mart',
    indexes = [
        {'columns': ['patient_id']},
        {'columns': ['last_modified_at']},
    ],
    materialized='incremental',
    unique_key='patient_id',
    incremental_strategy='merge'
) }}

with

patients as not materialized (
    select * from {{ ref('v2_stg_palette__patients') }}
    {% if is_incremental() %}
        where "last_modified_at" > (select max(last_modified_at) - interval '1 hour' from {{ this }})
    {% endif %}
),

final as (
    select
        t1.hospital_id,
        t1.patient_id,

        t1.patient_name,
        t1.patient_reg_no,
        t1.patient_birth_date,
        t1.patient_gender,

        t1.last_modified_at,
        t1.deleted_at
    from patients t1
)

select * from final
