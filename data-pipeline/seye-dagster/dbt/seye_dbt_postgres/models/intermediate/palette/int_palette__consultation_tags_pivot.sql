with

encounters as (
    select * from {{ ref('stg_palette__encounters')}}
),

consultation_tags as (
    select * from {{ ref('stg_palette__consultation_tags')}}
),

pivot_tags as (
    select

        {% for value in dbt_utils.get_column_values(ref('stg_palette__consultation_tags'), 'category') %}
            string_agg(
                distinct
                case
                    when consultation_tags.category = '{{ value }}'
                        then full_name
                    else null
                end,
                ', '
            ) as "tag_{{ value }}",
        {% endfor %}

        encounters.encounter_id as encounter_id

    from encounters
    left join consultation_tags
        on consultation_tags.tag_id = any(encounters.consultation_tag_ids)
    group by encounters.encounter_id
)

select
    *
from pivot_tags
