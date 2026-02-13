{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='ticket_refund_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('ticket_refund') }}
),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as ticket_refund_id,
        "encounterId" as encounter_id,
        "patientId" as patient_id,
        "ticketPurchaseId" as ticket_purchase_id,

        price as refund_amount,
        "refundedAt" as refunded_at,
        "isTaxable" as is_taxable,
        "ticketCode" as ticket_code,
        "ticketName" as ticket_name,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
)

select * from renamed
