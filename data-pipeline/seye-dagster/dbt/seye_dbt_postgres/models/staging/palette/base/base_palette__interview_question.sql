

with source as (

    select * from {{ source('fdw_palette_prod__public', 'interview_question') }}

),

renamed as (

    select
        "id" as interview_question_id,
        "interviewId" as interview_id,
        "hospitalId" as hospital_id,
        "subject",
        "isRequired" as is_required,
        "option",
        "weight"

    from source

)

select * from renamed

