with

hospitals as (
    select * from {{ ref('stg_palette__hospitals') }}
),

hospital_latest_encounter as (
    select * from {{ ref('int_palette__hospital_latest_encounter') }}
),

members as (
    select * from {{  ref('stg_palette__hospital_members') }}
),

active_hospitals as (
    select
        *
    from hospitals
    where exists (
        select 1
        from hospital_latest_encounter
        where
            hospitals.hospital_id = hospital_latest_encounter.hospital_id and
            "last_created_at" > current_timestamp - interval '1 month'
    )
),

active_members as (
    select

        members.contact_no,
        array_agg(distinct members.palette_user_id) as user_ids,
        array_agg(distinct active_hospitals.name) as hospitals,
        array_agg(distinct members.name) as name,
        case when max(members.doctor_info::text)::jsonb is null then false else true end as is_doctor,
        jsonb_path_query_first(max(members.doctor_info::text)::jsonb, '$.specialized[0].subject') #>> '{}' AS specialization,
        min(members.registered_at_utc) at time zone 'Asia/Seoul' as registered_at_kst,
        max(members.last_accessed_at_utc) at time zone 'Asia/Seoul' as last_accessed_at_kst

    from members
    inner join active_hospitals on members.hospital_id = active_hospitals.hospital_id
    where members.state = 'ACTIVE'
    group by members.contact_no
)

select * from active_members
order by registered_at_kst