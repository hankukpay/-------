{{ config(
    schema='staging',
    materialized='incremental',
    unique_key='tag_id',
    incremental_strategy='delete+insert'
) }}

with

source as (
    {{ palette_source_scan('tag') }}
),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as tag_id,

        "type",
        "fullName" as tag_full,
        string_to_array("fullName", '/') as tag_parts,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        last_modified_at
    from source
)

select * from renamed