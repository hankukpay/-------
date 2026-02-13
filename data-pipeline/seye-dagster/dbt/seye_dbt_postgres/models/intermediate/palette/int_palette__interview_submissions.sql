with interview_sends as (
    select * from {{ ref('stg_palette__interview_sends') }}
),

interview_submissions as (
    select * from {{ ref('stg_palette__interview_submissions') }}
),

interviews as (
    select * from {{ ref('stg_palette__interviews') }}
),

patients as (
    select * from {{ ref("stg_palette__patients")  }}
),

joined as (
    select

        t1.hospital_id,
        t1.interview_id,
        t1.interview_sent_id,
        t1.plan_id,
        t1.patient_id,
        t1.encounter_id,
        t1.medical_treatment_at,
        t1.submit_at,
        t1.type,

        t2.answers,

        t3.interview_name,
        t3.origin_interview_id,
        t3.interview_version_tz,

        t4.patient_name,
        t4.patient_phone

    from interview_sends t1
    left join interview_submissions t2 on t1.interview_sent_id = t2.interview_sent_id
    left join interviews t3 on t1.interview_id = t3.interview_id
    left join patients t4 on t1.patient_id = t4.patient_id
)

select * from joined