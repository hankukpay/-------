

with source as (

    select * from {{ source('fdw_seye_prod__external_data', 'influencer_and_partners') }}

),

renamed as (

    select
        "id",
        "no",
        "type",
        "name",
        "code",
        "description",
        "meta",
        "created_at",
        "updated_at"

    from source

)

select * from renamed

