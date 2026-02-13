

with source as (

    select * from {{ source('fdw_palette_prod__public', 'tag') }}

),

renamed as (

    select
        "id" as tag_id,
        "hospitalId" as hospital_id,
        "type",
        "name",
        "fullName" as full_name,
        "color",
        "createdAt" as created_at_utc,
        "updatedAt" as updated_at_utc,
        "depth",
        "deletedAt" as deleted_at_utc,
        "parentId" as parent_id,
        "weight"

    from source
    where "hospitalId" = '1246'

),

final as (

    select

        *,
        concat(substring(trim("full_name") from '^([^/]+)')) as category

    from renamed

)

select * from final

