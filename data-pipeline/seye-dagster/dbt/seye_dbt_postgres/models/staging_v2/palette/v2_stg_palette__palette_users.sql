{{ config(
    schema='staging',
    indexes = [
        {'columns': ['palette_user_id']},
    ],
    materialized='table'
) }}

with

source as (

    select * from {{ source('fdw_palette_prod__public', 'palette_user') }}

),

renamed as (
    select
        "id" as palette_user_id,
        "name" as palette_user_name
    from source
)

select * from renamed
