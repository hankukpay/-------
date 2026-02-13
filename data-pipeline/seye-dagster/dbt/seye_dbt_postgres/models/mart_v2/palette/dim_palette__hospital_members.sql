{{ config(
    schema='mart',
    indexes = [
        {'columns': ['hospital_member_id']},
    ],
    materialized='table'
) }}

with

members as (
    select * from {{ ref('v2_stg_palette__hospital_members') }}
),

users as (
    select * from {{ ref('v2_stg_palette__palette_users') }}
),

final as (
    select
        t1.hospital_id,
        t1.hospital_member_id,
        t2.palette_user_name as member_name
    from members t1
    inner join users t2 on t1.palette_user_id = t2.palette_user_id
)

select * from final