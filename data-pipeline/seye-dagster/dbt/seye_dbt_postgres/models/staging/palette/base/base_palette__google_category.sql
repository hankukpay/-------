with source as (
    select * from {{ source('fdw_palette_prod__public', 'google_category') }}
),

renamed as (
    select
        "id" as category_id,
        "hospitalId" as hospital_id,
        "partnerId" as merchant_id,
        "name" as category_name
    from source
)

select * from renamed
