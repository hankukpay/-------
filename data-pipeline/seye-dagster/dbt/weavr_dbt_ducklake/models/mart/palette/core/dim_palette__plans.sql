{{ config(
    schema='mart',
    materialized='view'
) }}

with

plans as (
    select * from {{ ref("stg_palette__plans") }}
),

final as (
    select
        hospital_id,
        plan_id,
        encounter_id,
        appointment_at,
        last_modified_at,
        deleted_at
    from plans
)

select * from final
