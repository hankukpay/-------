

with source as (

    select * from {{ source('fdw_crmmarketing_prod__bitnami_wordpress', 'wp_latepoint_agents') }}

),

renamed as (

    select
        "id" as "agent_id",
        "avatar_image_id",
        "bio_image_id",
        "first_name" as "agent_name",
        "last_name",
        "display_name",
        "title",
        "bio",
        "features",
        "email" as "agent_email",
        "phone",
        "password",
        "custom_hours",
        "wp_user_id",
        "status",
        "extra_emails",
        "extra_phones",
        "created_at",
        "updated_at"

    from source

),

final as (

    select

        agent_id,
        agent_name,
        agent_email

    from renamed

)

select * from final

