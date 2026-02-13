with

int_patient_time_log as (
    select * from {{ ref('int_palette__patient_time_log') }}
),

final as (
    select

        *,
        status_changed_at_utc at time zone 'Asia/Seoul' as status_changed_at_kst

    from int_patient_time_log
)

select * from final
order by resource_id, status_changed_at_utc
