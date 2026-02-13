{# TODO created_at -> updated_at #}
{{ config(
    schema='base',
    indexes = [
        {'columns': ['payment_item_id']},
        {'columns': ['last_modified_at']},
        {'columns': ['payment_id']},
    ],
    materialized='incremental',
    unique_key='payment_item_id',
    incremental_strategy='merge'
) }}

with

temp as (
    select
        *,
        "createdAt" as "updatedAt"
    from {{ source('fdw_palette_prod__public', 'payment_item') }}
),

source as (

    select * from temp

    {% if is_incremental() %}
        {% set max_at = run_query("select max(last_modified_at) - interval '1 hour' from " ~ this).columns[0].values()[0] %}
        where "updatedAt" > '{{ max_at }}' or "deletedAt" > '{{ max_at }}'
    {% endif %}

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
        greatest("updatedAt", "deletedAt") as last_modified_at
    from source
)

select * from renamed
