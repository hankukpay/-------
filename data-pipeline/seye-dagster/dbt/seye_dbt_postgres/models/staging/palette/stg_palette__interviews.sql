with base_interviews as (
    select * from {{ ref('base_palette__interview') }}
),

final as (
    select

        interview_id,
        hospital_id,
        interview_name,
        origin_interview_id,
        interview_version_tz

    from base_interviews
)

select * from final