with

base_palette_users as (
    select * from {{ ref('base_palette__palette_user') }}
),

base_hospital_members as (
    select * from {{ ref('base_palette__hospital_member') }}
),

joined as (
    select

        t1.hospital_id,
        t1.hospital_member_id,
        t1.state,
        t1.registered_at_utc,
        t1.last_accessed_at_utc,
        t1.last_accessed_ip,

        t2.palette_user_id,
        t2.name,
        t2.name_en,
        t2.contact_no,
        t2.zip_code,
        t2.address,
        t2.birth_date,
        t2.updated_at_utc,
        t2.doctor_info

    from base_hospital_members as t1
    left join base_palette_users as t2
        on t1.palette_user_id = t2.palette_user_id
)

select * from joined
order by hospital_id, hospital_member_id
