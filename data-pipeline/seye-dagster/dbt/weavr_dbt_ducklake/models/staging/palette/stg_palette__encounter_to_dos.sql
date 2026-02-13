{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='encounter_to_do_id',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns'
) }}

with

source as (
    {{ palette_source_scan('encounter_to_do') }}
),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as encounter_to_do_id,
        "patientId" as patient_id,
        "encounterId" as encounter_id,
        memo,
        "orderId" as order_id,
        "startAt" as start_at,
        "endAt" as end_at,
        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        "memberIds" as member_ids,
        last_modified_at
    from source
)

select * from renamed
