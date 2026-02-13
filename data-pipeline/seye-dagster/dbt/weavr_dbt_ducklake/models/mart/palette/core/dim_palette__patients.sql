{% set max_at = get_watermark_value() %}

{{ config(
    schema='mart',
    materialized='incremental',
    unique_key='patient_id',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns'
) }}

with

patients_source as not materialized (
    select * from {{ ref("stg_palette__patients") }}
),

{% if is_incremental() and max_at is not none %}
modified_introducer_patient_ids as (
    select distinct patient_id
    from patients_source
    where last_modified_at > '{{ max_at }}'
        and patient_id is not null
),

affected_patient_ids as (
    select patient_id
    from patients_source
    where last_modified_at > '{{ max_at }}'
        and patient_id is not null

    union

    select patient_id
    from patients_source
    where introducer_patient_id in (
        select patient_id from modified_introducer_patient_ids
    )
        and patient_id is not null
),

patients as not materialized (
    select *
    from patients_source
    where patient_id in (select patient_id from affected_patient_ids)
),
{% else %}
patients as not materialized (
    select * from patients_source
),
{% endif %}

introducers as not materialized (
    select
        hospital_id,
        patient_id,
        patient_name,
        last_modified_at as introducer_last_modified_at
    from patients_source
),

tags as not materialized (
    select
        hospital_id,
        tag_id,
        tag_full,
        tag_parts
    from {{ ref('stg_palette__tags') }}
),

patient_tag_ids as (
    select
        t1.hospital_id,
        t1.patient_id,
        try_cast(tag_id as bigint) as tag_id
    from patients t1
    cross join lateral unnest(t1.tag_ids) as u(tag_id)
    where tag_id is not null
),

patient_tags_enriched as (
    select
        t1.hospital_id,
        t1.patient_id,
        t2.tag_parts[1] as top_level,
        t2.tag_full
    from patient_tag_ids t1
    inner join tags t2
        on t1.hospital_id = t2.hospital_id
        and t1.tag_id = t2.tag_id
    where t2.tag_full is not null
),

patient_tags_grouped as (
    select
        hospital_id,
        patient_id,
        top_level,
        array_agg(distinct tag_full order by tag_full) as tag_fulls
    from patient_tags_enriched
    where top_level is not null
    group by 1, 2, 3
),

patient_tags_packed as (
    select
        hospital_id,
        patient_id,
        list(
            struct_pack(
                top_level := top_level,
                tag_fulls := tag_fulls
            )
            order by top_level
        ) as tag_fulls_by_top_level
    from patient_tags_grouped
    group by 1, 2
),

final as (
    select
        t1.hospital_id,
        t1.patient_id,
        t1.patient_name,
        t1.patient_reg_no,
        t1.patient_birth_date,
        t1.patient_tel_no,
        t1.patient_address,
        t1.patient_address_detail,
        t1.introducer_patient_id,
        t3.patient_name as introducer_patient_name,
        t1.patient_gender,

        coalesce(
            t2.tag_fulls_by_top_level,
            []
        ) as tag_fulls_by_top_level,
        {{ map_from_struct_list(
            't2.tag_fulls_by_top_level',
            'top_level',
            'tag_fulls'
        ) }} as tag_fulls_by_top_level_map,

        greatest(
            t1.last_modified_at,
            coalesce(t3.introducer_last_modified_at, timestamp '1900-01-01')
        ) as last_modified_at,
        t1.deleted_at

    from patients t1
    left join patient_tags_packed t2
        on t1.hospital_id = t2.hospital_id
        and t1.patient_id = t2.patient_id
    left join introducers t3
        on t1.hospital_id = t3.hospital_id
        and t1.introducer_patient_id = t3.patient_id
)

select * from final
