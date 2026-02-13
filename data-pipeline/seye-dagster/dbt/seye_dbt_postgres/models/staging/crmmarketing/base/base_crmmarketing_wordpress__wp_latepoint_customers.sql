

with source as (

    select * from {{ source('fdw_crmmarketing_prod__bitnami_wordpress', 'wp_latepoint_customers') }}

),

renamed as (

    select
        "id" as "customer_id",
        "first_name" as "customer_name",
        "last_name",
        "email",
        "phone" as "customer_phone",
        "avatar_image_id",
        "status",
        "password",
        "activation_key",
        "account_nonse",
        "google_user_id",
        "facebook_user_id",
        "wordpress_user_id",
        "is_guest",
        "notes",
        "admin_notes",
        "created_at",
        "updated_at"

    from source

),

final as (

    select

        customer_id,
        customer_name,
        regexp_replace("customer_phone", '[^0-9+]', '', 'g') as customer_phone

    from renamed

)

select * from final

