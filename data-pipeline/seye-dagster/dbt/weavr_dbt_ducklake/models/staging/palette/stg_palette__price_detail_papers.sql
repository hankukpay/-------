{% set max_at = get_watermark_value() %}

{% set delete_price_detail_paper_rows %}
{% if is_incremental() and max_at is not none %}
with affected_price_detail_papers as (
    select
        "id" as price_detail_paper_id
    from (
        {{ palette_source_scan(
            'price_detail_paper',
            updated_at_col='coalesce("updatedAt", "createdAt")',
            deleted_at_col='"deletedAt"'
        ) }}
    ) source
)
delete from {{ this }}
where price_detail_paper_id in (select price_detail_paper_id from affected_price_detail_papers);
{% endif %}
{% endset %}

{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='order_price_detail_sk',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns',
    pre_hook=delete_price_detail_paper_rows
) }}

{% set order_price_detail_type = 'STRUCT(code VARCHAR, "orderId" BIGINT, "itemId" BIGINT, "nameKo" VARCHAR, "isTaxable" BOOLEAN, "totalCharge" BIGINT, "originalTotalCharge" BIGINT)[]' %}

with

price_detail_papers as not materialized (
    select
        "id" as price_detail_paper_id,
        "hospitalId" as hospital_id,
        "encounterId" as encounter_id,

        try_cast(
            try_cast("coveredOrders" as json) as {{ order_price_detail_type }}
        ) as covered_orders,
        try_cast(
            try_cast("selfBurdenUnder100Orders" as json) as {{ order_price_detail_type }}
        ) as self_burden_under_100_orders,
        try_cast(
            try_cast("selfBurden100Orders" as json) as {{ order_price_detail_type }}
        ) as self_burden_100_orders,
        try_cast(
            try_cast("nonCoveredOrders" as json) as {{ order_price_detail_type }}
        ) as non_covered_orders,
        try_cast(
            try_cast("paperOrders" as json) as {{ order_price_detail_type }}
        ) as paper_orders,
        try_cast(
            try_cast("ticketPurchases" as json) as {{ order_price_detail_type }}
        ) as ticket_purchases,
        try_cast(
            try_cast("vaccinationOrders" as json) as {{ order_price_detail_type }}
        ) as vaccination_orders,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at

    from (
        {{ palette_source_scan(
            'price_detail_paper',
            updated_at_col='coalesce("updatedAt", "createdAt")',
            deleted_at_col='"deletedAt"'
        ) }}
    ) source
),

order_rows as not materialized (
    select
        t1.price_detail_paper_id,
        t1.hospital_id,
        t1.encounter_id,
        t1.created_at as price_detail_paper_created_at,
        t1.updated_at as price_detail_paper_updated_at,
        t1.deleted_at as price_detail_paper_deleted_at,
        t1.last_modified_at,
        bucket.order_bucket,
        order_price_detail

    from price_detail_papers t1
    cross join lateral unnest(
        list_filter(
            [
                struct_pack(
                    order_bucket := 'covered_orders',
                    order_price_details := t1.covered_orders
                ),
                struct_pack(
                    order_bucket := 'self_burden_under_100_orders',
                    order_price_details := t1.self_burden_under_100_orders
                ),
                struct_pack(
                    order_bucket := 'self_burden_100_orders',
                    order_price_details := t1.self_burden_100_orders
                ),
                struct_pack(
                    order_bucket := 'non_covered_orders',
                    order_price_details := t1.non_covered_orders
                ),
                struct_pack(
                    order_bucket := 'paper_orders',
                    order_price_details := t1.paper_orders
                ),
                struct_pack(
                    order_bucket := 'ticket_purchases',
                    order_price_details := t1.ticket_purchases
                ),
                struct_pack(
                    order_bucket := 'vaccination_orders',
                    order_price_details := t1.vaccination_orders
                )
            ],
            x -> coalesce(array_length(x.order_price_details), 0) > 0
        )
    ) as buckets(bucket)
    cross join lateral unnest(bucket.order_price_details) as orders(order_price_detail)
),

order_rows_flat as not materialized (
    select
        price_detail_paper_id,
        hospital_id,
        encounter_id,
        price_detail_paper_created_at,
        price_detail_paper_updated_at,
        price_detail_paper_deleted_at,
        last_modified_at,

        order_price_detail.orderId as order_id,
        order_price_detail.itemId as item_id,
        nullif(order_price_detail.code, '') as code,
        nullif(order_price_detail.nameKo, '') as name_ko,
        order_price_detail.isTaxable as is_taxable,
        order_bucket,
        case
            when order_bucket in (
                'paper_orders',
                'vaccination_orders',
                'ticket_purchases'
            ) then order_bucket
            else 'order_v2'
        end as order_id_system,
        order_price_detail.totalCharge as total_charge,
        order_price_detail.originalTotalCharge as original_total_charge

    from order_rows
    where order_price_detail.orderId is not null
),

order_rows_deduped as not materialized (
    select
        price_detail_paper_id,
        hospital_id,
        encounter_id,
        order_id_system,
        order_id,

        any_value(item_id) as item_id,
        any_value(code) as code,
        any_value(name_ko) as name_ko,
        any_value(is_taxable) as is_taxable,
        any_value(order_bucket) as order_bucket,
        sum(coalesce(total_charge, 0)) as total_charge,
        sum(coalesce(original_total_charge, 0)) as original_total_charge,

        any_value(price_detail_paper_created_at) as price_detail_paper_created_at,
        any_value(price_detail_paper_updated_at) as price_detail_paper_updated_at,
        any_value(price_detail_paper_deleted_at) as price_detail_paper_deleted_at,
        max(last_modified_at) as last_modified_at

    from order_rows_flat
    group by 1, 2, 3, 4, 5
),

final as (
    select
        {{ dbt_utils.generate_surrogate_key([
            'hospital_id',
            'order_id_system',
            'order_id'
        ]) }} as order_price_detail_sk,

        hospital_id,
        encounter_id,
        price_detail_paper_id,

        order_id_system,
        order_id,
        item_id,
        code,
        name_ko,
        is_taxable,
        order_bucket,
        total_charge,
        original_total_charge,

        price_detail_paper_created_at,
        price_detail_paper_updated_at,
        price_detail_paper_deleted_at,
        last_modified_at

    from order_rows_deduped
)

select * from final
