{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='ticket_purchase_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('ticket_purchase') }}
),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as ticket_purchase_id,
        "patientId" as patient_id,
        "encounterId" as encounter_id,
        "ticketId" as ticket_id,
        "ticketCode" as ticket_code,
        "ticketName" as ticket_name,
        "count" as count,

        price,
        "isTaxable" as is_taxable,
        "expiredAt" as expired_at,
        "couponAppliedId" as coupon_applied_id,
        "ticketRefundId" as ticket_refund_id,
        "discountPrice" as discount_price,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
)

select * from renamed
