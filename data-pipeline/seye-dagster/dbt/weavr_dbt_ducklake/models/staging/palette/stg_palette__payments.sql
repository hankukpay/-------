{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='payment_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('payment') }}
),

renamed as (
    select
        "id" as payment_id,
        "hospitalId" as hospital_id,
        "patientId" as patient_id,
        "encounterId" as encounter_id,

        coalesce("nhisCharge", 0)
            + coalesce("copayment", 0)
            + coalesce("copayment100", 0)
            + coalesce("copaymentDiscountNonCovered", "copaymentNonCovered", 0)
            + coalesce("carInsuranceCharge", 0) as charge_after_discount,

        coalesce("nhisCharge", 0)
            + coalesce("carInsuranceCharge", 0) as insurance_claim,

        coalesce("copayment", 0)
            + coalesce("copayment100", 0)
            + coalesce("copaymentDiscountNonCovered", "copaymentNonCovered", 0) as patient_copay,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
)

select * from renamed
