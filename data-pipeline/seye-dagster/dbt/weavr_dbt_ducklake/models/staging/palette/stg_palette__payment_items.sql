{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='payment_item_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('payment_item') }}
),

renamed as (
    select
        "id" as payment_item_id,
        "hospitalId" as hospital_id,
        "paymentId" as payment_id,

        type,
        amount,
        "originId" as origin_id,
        "refundedAt" as refunded_at,
        "refundedItemId" as refunded_item_id,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
)

select * from renamed
