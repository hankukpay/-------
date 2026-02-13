{{ config(
    schema='mart',
    materialized='table'
) }}

with

members as (
    select * from {{ ref("stg_palette__hospital_members") }}
),

users as (
    select * from {{ ref("stg_palette__palette_users") }}
),

departments as (
    select * from {{ ref("stg_palette__hospital_departments") }}
),

job_groups as (
    select * from {{ ref("stg_palette__hospital_job_groups") }}
),

final as (
    select
        t1.hospital_id,
        t1.hospital_member_id,
        t2.palette_user_name as member_name,

        t1.department_id,
        t3.department_name,
        t1.job_group_id,
        t4.job_group_name
    from members t1
    inner join users t2 on t1.palette_user_id = t2.palette_user_id
    left join departments t3
        on t1.hospital_id = t3.hospital_id
        and t1.department_id = t3.department_id
    left join job_groups t4
        on t1.hospital_id = t4.hospital_id
        and t1.job_group_id = t4.job_group_id
)

select * from final
