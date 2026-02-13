with

patient_location_info_log as (
    select * from {{ ref('stg_palette_log__patient_location_info_log') }}
),

rename as (
    select

        *,
        performer_name as status_changed_by

    from patient_location_info_log

),

time_in_status as (
    select

        *,
        lead(status_changed_at_utc) over (partition by resource_id order by status_changed_at_utc) - status_changed_at_utc as time_in_status

    from rename
),

status as (
    select

        *,
        case action
            when 'DELETE'
                then '내보내기:종료'
            else
                waiting_list_name || ':' || state_name
        end as status

    from time_in_status
),

next_status as (
    select

        *,

        lead(performer_name) over (partition by resource_id order by status_changed_at_utc) as next_status_changed_by,
        lead(status) over (partition by resource_id order by status_changed_at_utc) as next_status

    from status
),

final as (
    select

        patient_location_info_id,
        hospital_id,
        resource_id,
        patient_id,
        patient_name,
        status,
        next_status,
        time_in_status,
        status_changed_at_utc,
        status_changed_by,
        next_status_changed_by,
        waiting_list_id,
        waiting_list_name,
        state_id,
        state_name

    from next_status
    where action != 'DELETE'
)

select * from final
order by resource_id, status_changed_at_utc
