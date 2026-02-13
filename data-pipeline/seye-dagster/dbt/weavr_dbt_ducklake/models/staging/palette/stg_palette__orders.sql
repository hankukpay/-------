{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='order_id',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns'
) }}

with

source as (
    {{ palette_source_scan('order_v2') }}
),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as order_id,
        "encounterId" as encounter_id,
        "patientId" as patient_id,
        code,
        name,
        "isTaxable" as is_taxable,
        "isInHospital" as is_in_hospital,
        "ticketUseId" as ticket_use_id,
        "couponAppliedId" as coupon_applied_id,
        "packageOptionId" as package_option_id,
        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
)

select * from renamed
