

with source as (

    select * from {{ source('fdw_palette_prod__public', 'schedule_tag') }}

),

renamed as (

    select
        "id" as schedule_tag_id,
        "hospitalId" as hospital_id,
        "name",
        "subtypes",
        "chartTemplateId" as chart_template_id,
        "weight"

    from source
    where "hospitalId" = '1246'

)

select * from renamed

