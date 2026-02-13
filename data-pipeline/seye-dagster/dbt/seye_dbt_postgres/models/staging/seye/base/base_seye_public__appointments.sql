with source as (

    select * from {{  source('fdw_seye_prod__public', 'appointment') }}

),

renamed as (

    select
        "id",
        "language",
        "hospital_id",
        "schedule_id",
        "schedule_name",
        "appointment_id",
        "name",
        "country_code",
        "mobile",
        "email",
        "date",
        "time",
        "products",
        "request_details",
        "referral_code",
        "source_url",
        "user_agent",
        "referer",
        "ip",
        "created_at",
        "email_request_id",
        "host",
        "birth_date",
        "deleted_at",
        "updated_at"
    from source
)

select * from renamed