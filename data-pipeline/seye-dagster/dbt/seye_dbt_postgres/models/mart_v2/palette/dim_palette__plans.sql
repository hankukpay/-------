{{ config(
    schema='mart',
    indexes = [
        {'columns': ['plan_id']},
        {'columns': ['encounter_id']},
        {'columns': ['last_modified_at']},
    ],
    materialized='incremental',
    unique_key='plan_id',
    incremental_strategy='merge'
) }}

with

plans as not materialized (
    select * from {{ ref('v2_stg_palette__plans') }}
    {% if is_incremental() %}
        where "last_modified_at" > (select max(last_modified_at) - interval '1 hour' from {{ this }})
    {% endif %}
),

final as (
    select
        t1.hospital_id,
        t1.plan_id,

        t1.encounter_id,
        t1.appointment_at,

        t1.last_modified_at,
        t1.deleted_at
    from plans t1
)

select * from final
