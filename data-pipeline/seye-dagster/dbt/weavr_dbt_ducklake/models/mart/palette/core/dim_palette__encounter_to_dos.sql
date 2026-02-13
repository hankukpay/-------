{% set max_at = get_watermark_value() %}

{{ config(
    schema='mart',
    materialized='incremental',
    unique_key='encounter_to_do_id',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns'
) }}

with

encounter_to_dos as not materialized (
    select * from {{ ref('stg_palette__encounter_to_dos') }}
    {% if is_incremental() and max_at is not none %}
        where last_modified_at > '{{ max_at }}'
    {% endif %}
),

active_encounter_to_dos as (
    select *
    from encounter_to_dos
    where deleted_at is null
),

members as not materialized (
    select * from {{ ref('dim_palette__hospital_members') }}
),

member_ids as (
    select
        t1.hospital_id,
        t1.encounter_to_do_id,
        try_cast(member_id as bigint) as hospital_member_id
    from active_encounter_to_dos t1
    cross join lateral unnest(t1.member_ids) as u(member_id)
    where member_id is not null
),

members_enriched as (
    select
        t1.hospital_id,
        t1.encounter_to_do_id,
        t2.member_name,
        t2.department_name,
        t2.job_group_name
    from member_ids t1
    left join members t2
        on t1.hospital_id = t2.hospital_id
        and t1.hospital_member_id = t2.hospital_member_id
    where t2.member_name is not null
),

job_groups as (
    select
        hospital_id,
        encounter_to_do_id,
        job_group_name as group_name,
        array_agg(distinct member_name order by member_name) as member_names
    from members_enriched
    where job_group_name is not null
    group by 1, 2, 3
),

job_groups_packed as (
    select
        hospital_id,
        encounter_to_do_id,
        list(
            struct_pack(
                group_name := group_name,
                member_names := member_names
            )
            order by group_name
        ) as member_job_groups
    from job_groups
    group by 1, 2
),

departments as (
    select
        hospital_id,
        encounter_to_do_id,
        department_name as group_name,
        array_agg(distinct member_name order by member_name) as member_names
    from members_enriched
    where department_name is not null
    group by 1, 2, 3
),

departments_packed as (
    select
        hospital_id,
        encounter_to_do_id,
        list(
            struct_pack(
                group_name := group_name,
                member_names := member_names
            )
            order by group_name
        ) as member_departments
    from departments
    group by 1, 2
),

final as (
    select
        t1.hospital_id,
        t1.encounter_to_do_id,
        t1.patient_id,
        t1.encounter_id,
        t1.memo,
        t1.order_id,
        t1.start_at,
        t1.end_at,
        t1.created_at,
        t1.updated_at,
        t1.deleted_at,
        t1.member_ids,

        coalesce(
            t2.member_job_groups,
            []
        ) as member_job_groups,
        {{ map_from_struct_list(
            't2.member_job_groups',
            'group_name',
            'member_names'
        ) }} as member_names_by_job_group,
        coalesce(
            t3.member_departments,
            []
        ) as member_departments,
        {{ map_from_struct_list(
            't3.member_departments',
            'group_name',
            'member_names'
        ) }} as member_names_by_department,

        t1.last_modified_at

    from encounter_to_dos t1
    left join job_groups_packed t2
        on t1.hospital_id = t2.hospital_id
        and t1.encounter_to_do_id = t2.encounter_to_do_id
    left join departments_packed t3
        on t1.hospital_id = t3.hospital_id
        and t1.encounter_to_do_id = t3.encounter_to_do_id
)

select * from final
