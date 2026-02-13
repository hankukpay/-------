with

base_schedule_tags as (
    select * from {{ ref('base_palette__schedule_tag') }}
),

final as (
    select
        schedule_tag_id,
        hospital_id,
        name
    from base_schedule_tags
)

select * from final
