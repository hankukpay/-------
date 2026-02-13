with base_interview_answers as (
    select * from {{ ref('base_palette__interview_sent') }}
),

final as (
    select

        interview_sent_id,
        interview_id,
        hospital_id,
        plan_id,
        encounter_id,
        patient_id,
        medical_treatment_at,
        submit_at,
        type

    from base_interview_answers
)

select * from final