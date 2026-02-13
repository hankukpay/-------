{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='subsidy_item_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('subsidy_item') }}
),

renamed as (
    select
        "id" as subsidy_item_id,
        "hospitalId" as hospital_id,
        "paymentId" as payment_id,

        amount,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at

    from source
)

select * from renamed
