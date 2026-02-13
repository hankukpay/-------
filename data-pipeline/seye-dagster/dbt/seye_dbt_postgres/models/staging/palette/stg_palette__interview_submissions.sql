with base_interview_answers as (
    select * from {{ ref('base_palette__interview_answer') }}
),

base_interview_questions as (
    select * from {{ ref('base_palette__interview_question') }}
),

sent_summary as (
    select
        t1.interview_sent_id,
        min(t1.hospital_id) as hospital_id,
        min(t2.interview_id) as interview_id,
        min(t1.created_at) as created_at
    from base_interview_answers t1
    join base_interview_questions t2 on t1.interview_question_id = t2.interview_question_id
    group by t1.interview_sent_id
),

joined as (
    select
        t1.hospital_id,
        t1.interview_id,
        t1.interview_sent_id,
        json_agg(
            json_build_object(
                'Q',
                t2.subject,
                'A',
                coalesce(
                    case
                        when t3.answer ->> 'type' in ('SHORT_ANSWER', 'NORMAL_SCALE') then t3.answer ->> 'value'
                        when t3.answer ->> 'type' = 'MULTIPLE_CHOICE' then (
                            select string_agg(elem ->> 'text', ' | ')
                            from jsonb_array_elements(t3.answer -> 'value') as elem
                        )
                        else ''
                    end,
                '')
            ) order by t2.weight
        ) as answers,
        t1.created_at
    from sent_summary t1
    join base_interview_questions t2
      on t2.hospital_id = t1.hospital_id and t2.interview_id = t1.interview_id
    left join base_interview_answers t3
      on t3.interview_sent_id = t1.interview_sent_id and t3.interview_question_id = t2.interview_question_id
    group by t1.hospital_id, t1.interview_id, t1.interview_sent_id, t1.created_at
)

select * from joined
