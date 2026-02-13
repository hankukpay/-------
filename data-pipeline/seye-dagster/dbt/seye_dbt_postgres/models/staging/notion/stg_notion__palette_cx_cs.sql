
with source as (

    select * from {{ source('dlt_notion', 'palette_cx_cs') }}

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
        {{ flatten_notion_properties(source('dlt_notion', 'palette_cx_cs')) }}

    from {{  source('dlt_notion', 'palette_cx_cs') }}
)

select * from rename