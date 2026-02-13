

with source as (

    select * from {{ source('fdw_palette_prod__public', 'prepayment') }}

),

renamed as (

    select
        "id" as prepayment_id,
        "hospitalId" as hospital_id,
        "patientId" as patient_id,
        "encounterId" as encounter_id,
        "paymentItemId" as payment_item_id,
        "amount",
        "depositType" as deposit_type,
        "paymentType" as payment_type,
        "createdAt" as created_at_utc,
        "taxType" as tax_type,
        "cashReceiptIdNo",
        "cashReceiptConfirmNo",
        "isAccountTransfer",
        "installments",
        "cashReceiptApprovedAt",
        "cashReceiptType",
        "deletedAt" as deleted_at_utc,
        "memberId",
        "deleteMemberId"

    from source
    where "hospitalId" = '1246'
        and "deletedAt" is null

)

select * from renamed

