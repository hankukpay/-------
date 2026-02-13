

with source as (

    select * from {{ source('fdw_palette_prod__public', 'interview_answer') }}

),

renamed as (

    select
        "id" as interview_answer_id,
        "hospitalId" as hospital_id,
        "sentId" as interview_sent_id,
        "questionId" as interview_question_id,
        "answer",
        "createdAt" as created_at

    from source

)

select * from renamed

