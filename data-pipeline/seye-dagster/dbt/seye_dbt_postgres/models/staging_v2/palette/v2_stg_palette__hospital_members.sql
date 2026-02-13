{{ config(
    schema='staging',
    indexes = [
        {'columns': ['hospital_member_id']},
    ],
    materialized='table'
) }}

with

source as (

    select * from {{ source('fdw_palette_prod__public', 'hospital_member') }}

),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as hospital_member_id,
        "userId" as palette_user_id
    from source
)

select * from renamed
