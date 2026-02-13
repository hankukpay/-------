
with source as (

    select * from {{ source('dlt_notion', 'palette_migration') }}

),

rename as (
    select

        object,
        id,
        created_time,
        last_edited_time,
        created_by,
        last_edited_by,
        parent,
        archived,
        in_trash,
        url,
        {{ flatten_notion_properties(source('dlt_notion', 'palette_migration')) }}

    from {{  source('dlt_notion', 'palette_migration') }}
)

select * from rename