

with source as (

    select * from {{ source('fdw_crmmarketing_prod__bitnami_wordpress', 'wp_latepoint_services') }}

),

renamed as (

    select
        "id" as "service_id",
        "name" as "service_name",
        "short_description" as "notification_phone_numbers",
        "is_price_variable",
        "price_min" as "service_lead_price",
        "price_max",
        "charge_amount",
        "deposit_amount",
        "is_deposit_required",
        "duration_name",
        "override_default_booking_status",
        "duration",
        "buffer_before",
        "buffer_after",
        "category_id",
        "order_number",
        "selection_image_id",
        "description_image_id",
        "bg_color",
        "timeblock_interval",
        "capacity_min",
        "capacity_max",
        "status",
        "visibility",
        "created_at",
        "updated_at"

    from source

),

final as (

    select

        service_id,
        service_name,
        notification_phone_numbers,
        service_lead_price

    from renamed
)

select * from final

