

with source as (

    select * from {{ source('fdw_palette_prod__public', 'hospital_member') }}

),

renamed as (

    select
        "id" as hospital_member_id,
        "hospitalId" as hospital_id,
        "userId" as palette_user_id,
        "inviteEmail",
        "state",
        "subjects",
        "departmentId",
        "jobGroupId",
        "registeredAt" as registered_at_utc,
        "newPermissionId",
        "lastAccessedAt" as last_accessed_at_utc,
        "lastAccessedIp" as last_accessed_ip,
        "deactivatedAt" as deactivated_at_utc

    from source

),

final as (

    select

        hospital_id,
        hospital_member_id,
        palette_user_id,
        state,
        registered_at_utc,
        last_accessed_at_utc,
        last_accessed_ip,
        deactivated_at_utc

    from renamed

)

select * from final
order by hospital_id, hospital_member_id

