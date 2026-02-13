

with source as (

    select * from {{ source('fdw_palette_prod__public', 'payment_item') }}

),

renamed as (

    select
        "id" as "payment_item_id",
        "hospitalId" as "hospital_id",
        "paymentId" as "payment_id",
        "type",
        "amount",
        "cashReceiptIdNo" as "cash_receipt_id_no",
        "cashReceiptConfirmNo",
        "discountReason" as "discount_reason",
        "deletedAt" as "deleted_at",
        "deletePerformMemberId",
        "createPerformMemberId",
        "createdAt",
        "installments",
        "isAccountTransfer" as "is_account_transfer",
        "applyVat",
        "net",
        "vat",
        "taxableAndTax",
        "nonTaxable",
        "cashReceiptApprovedAt",
        "cashReceiptType" as cash_receipt_type,
        "originId",
        "paidAt",
        "patientId",
        "encounterId",
        "refundedAt" as "refunded_at",
        "refundedItemId" as refunded_item_id,
        "subType" as sub_type

    from source
    where "hospitalId" = '1246'

),

valid_payment_items as (

    select
        *
    from renamed
    where deleted_at is null
        and refunded_at is null
        and refunded_item_id is null

),

pivot as (

    select

        payment_id,
        sum(case when type = 'CASH' then amount else 0 end) as cash,
        sum(case when type = 'CREDIT' then amount else 0 end) as credit,
        sum(case when type = 'DISCOUNT' then amount else 0 end) as discount,
        sum(case when type = 'PREPAYMENT' then amount else 0 end) as prepayment,
        sum(case when type = 'CASH' and sub_type = '계좌이체' then amount else 0 end) as cash_via_bank_transfer,
        sum(case when type = 'CASH' and sub_type = '창구수납' then amount else 0 end) as cash_direct_payment,
        sum(case when type = 'CASH' and cash_receipt_type is not null then amount else 0 end) as cash_receipt,
        string_agg(discount_reason, ', ') as discount_reasons

    from valid_payment_items
    group by payment_id

),

final as (

    select
        payment_id,
        cash,
        credit,
        discount,
        prepayment,
        cash_via_bank_transfer,
        cash_direct_payment,
        cash_receipt,
        discount_reasons,
        cash + credit + discount + prepayment as total_paid,
        cash + credit as total_paid_excluding_discount_and_prepayment

    from pivot

)

select * from final

