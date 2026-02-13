

with source as (

    select * from {{ source('fdw_palette_prod__public', 'ticket') }}

),

renamed as (

    select
        "id" as ticket_id,
        "hospitalId" as hospital_id,
        "packageId" as package_id,
        "name",
        "nameEn",
        "code",
        "price",
        "count",
        "validity",
        "state",
        "createdAt",
        "updatedAt",
        "deletedAt"

    from source
    where "hospitalId" = '1246'

)

select * from renamed

