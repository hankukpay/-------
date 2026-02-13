with

patients as (
    select * from {{ ref("stg_palette__patients_seye") }}
),

patient_tags as (
    select * from {{ ref('stg_palette__patient_tags') }}
),

pivot_tags as (

    select

        {% for value in dbt_utils.get_column_values(ref('stg_palette__patient_tags'), 'category') %}
            string_agg(
                distinct
                case
                    when patient_tags.category = '{{ value }}'
                        then full_name
                    else null
                end,
                ', '
            ) as "tag_{{ value }}",
        {% endfor %}

        patients.patient_id as patient_id

    from patients
    left join patient_tags
        on patient_tags.tag_id = any(patients.patient_tag_ids)
    group by patients.patient_id

)

select * from pivot_tags
