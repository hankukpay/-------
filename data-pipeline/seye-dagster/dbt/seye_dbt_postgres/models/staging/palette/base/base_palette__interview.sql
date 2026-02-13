

with source as (

    select * from {{ source('fdw_palette_prod__public', 'interview') }}

),

renamed as (

    select
        "id" as interview_id,
        "hospitalId" as hospital_id,
        "name" as interview_name,
        "description",
        coalesce("originId", id) as origin_interview_id,
        "createdAt",
        "version" as interview_version_tz

    from source

)

select * from renamed

