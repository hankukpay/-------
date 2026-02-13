{{ config(
    schema='staging',
    materialized='table'
) }}

with

source as (

    select * from {{ source('palette', 'palette_user') }}

),

renamed as (
    select
        "id" as palette_user_id,
        "name" as palette_user_name
    from source
)

select * from renamed
