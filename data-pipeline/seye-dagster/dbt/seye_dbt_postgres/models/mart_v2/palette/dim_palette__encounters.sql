{{ config(
    schema='mart',
    indexes = [
        {'columns': ['encounter_id']},
        {'columns': ['last_modified_at']},
    ],
    materialized='incremental',
    unique_key='encounter_id',
    incremental_strategy='merge'
) }}

with

encounters as not materialized (
    select * from {{ ref('v2_stg_palette__encounters') }}
    {% if is_incremental() %}
        where "last_modified_at" > (select max(last_modified_at) - interval '1 hour' from {{ this }})
    {% endif %}
),

final as (
    select
        t1.hospital_id,
        t1.encounter_id,

        t1.treatment_at,
        t1.is_first_visit,
        t1.doctor_member_id,
        t1.purpose_of_visit_id,

        t1.last_modified_at,
        t1.deleted_at
    from encounters t1
)

select * from final
