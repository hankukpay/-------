{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='prepayment_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('prepayment') }}
),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as prepayment_id,
        "patientId" as patient_id,
        "encounterId" as encounter_id,

        amount,
        "paymentType" as payment_type,
        "paidAt" as paid_at,
        "originId" as origin_id,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
)

select * from renamed
