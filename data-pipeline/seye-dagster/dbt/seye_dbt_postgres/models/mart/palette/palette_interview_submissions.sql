with

submissions as (
    select * from {{ ref('int_palette__interview_submissions') }}
)

select * from submissions