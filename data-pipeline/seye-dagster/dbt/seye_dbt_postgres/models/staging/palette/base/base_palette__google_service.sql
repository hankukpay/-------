with source as (
    select * from {{ source('fdw_palette_prod__public', 'google_service') }}
),

renamed as (
    select
        "id" as service_id,
        "hospitalId" as hospital_id,
        "partnerId" as merchant_id,
        "categoryId" as category_id,
        "name" as service_name,
        "description" as description,
        "weight" as rank
    from source
)

select * from renamed
