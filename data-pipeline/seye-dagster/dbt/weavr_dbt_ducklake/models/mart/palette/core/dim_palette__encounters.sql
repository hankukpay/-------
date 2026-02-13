{% set max_at = get_watermark_value() %}

{{ config(
    schema='mart',
    materialized='incremental',
    unique_key='encounter_id',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns'
) }}

with

encounters as not materialized (
    select * from {{ ref("stg_palette__encounters") }}
),

patients as not materialized (
    select * from {{ ref("stg_palette__patients") }}
),

tags as not materialized (
    select
        hospital_id,
        tag_id,
        tag_full,
        tag_parts
    from {{ ref('stg_palette__tags') }}
),

members as not materialized (
    select
        hospital_id,
        hospital_member_id,
        member_name
    from {{ ref('dim_palette__hospital_members') }}
),

{% if is_incremental() and max_at is not none %}
modified_patient_ids as (
    select distinct patient_id
    from patients
    where last_modified_at > '{{ max_at }}'
        and patient_id is not null
),

modified_encounters as (
    select distinct encounter_id
    from encounters
    where last_modified_at > '{{ max_at }}'
        and encounter_id is not null

    union

    select distinct encounter_id
    from encounters
    where patient_id in (select patient_id from modified_patient_ids)
        and encounter_id is not null
),
{% endif %}

filtered_encounters as (
    select *
    from encounters
    {% if is_incremental() and max_at is not none %}
    where encounter_id in (select encounter_id from modified_encounters)
    {% endif %}
),

encounter_tag_ids as (
    select
        t1.hospital_id,
        t1.encounter_id,
        try_cast(tag_id as bigint) as tag_id
    from filtered_encounters t1
    cross join lateral unnest(t1.tag_ids) as u(tag_id)
    where tag_id is not null
),

encounter_tags_enriched as (
    select
        t1.hospital_id,
        t1.encounter_id,
        t2.tag_parts[1] as top_level,
        t2.tag_full
    from encounter_tag_ids t1
    inner join tags t2
        on t1.hospital_id = t2.hospital_id
        and t1.tag_id = t2.tag_id
    where t2.tag_full is not null
),

encounter_tags_grouped as (
    select
        hospital_id,
        encounter_id,
        top_level,
        array_agg(distinct tag_full order by tag_full) as tag_fulls
    from encounter_tags_enriched
    where top_level is not null
    group by 1, 2, 3
),

encounter_tags_packed as (
    select
        hospital_id,
        encounter_id,
        list(
            struct_pack(
                top_level := top_level,
                tag_fulls := tag_fulls
            )
            order by top_level
        ) as tag_fulls_by_top_level
    from encounter_tags_grouped
    group by 1, 2
),

final as (
    select
        t1.hospital_id,
        t1.encounter_id,
        t1.patient_id,

        t1.claim_type,
        t1.treatment_at,
        t1.is_first_visit,
        t1.doctor_member_id,
        t4.member_name as doctor_name,
        t1.purpose_of_visit_id,
        t1.purpose_of_visit_detail,
        case
            when t1.treatment_at >= t2.patient_birth_date at time zone 'Asia/Seoul'
                then age(t1.treatment_at, t2.patient_birth_date at time zone 'Asia/Seoul')
            else null
        end as age_at_visit,

        t1.deleted_at,
        greatest(
            t1.last_modified_at,
            t2.last_modified_at
        ) as last_modified_at,

        coalesce(
            t3.tag_fulls_by_top_level,
            []
        ) as tag_fulls_by_top_level,
        {{ map_from_struct_list(
            't3.tag_fulls_by_top_level',
            'top_level',
            'tag_fulls'
        ) }} as tag_fulls_by_top_level_map

    from filtered_encounters t1
    left join patients t2 on t1.patient_id = t2.patient_id
    left join members t4
        on t1.hospital_id = t4.hospital_id
        and t1.doctor_member_id = t4.hospital_member_id
    left join encounter_tags_packed t3
        on t1.hospital_id = t3.hospital_id
        and t1.encounter_id = t3.encounter_id
)

select * from final
