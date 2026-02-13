{{ config(
    schema='mart',
    indexes = [
        {'columns': ['patient_id, tag_id']},
        {'columns': ['patient_tag_sk']},
        {'columns': ['last_modified_at']},
    ],
    materialized='incremental',
    unique_key='patient_tag_sk',
    incremental_strategy='merge'
) }}

with

patients as not materialized (
    select * from {{ ref('v2_stg_palette__patients') }}
    {% if is_incremental() %}
        where "last_modified_at" > (select max(last_modified_at) - interval '1 hour' from {{ this }})
    {% endif %}
),

unnested as (
    select

        t1.patient_id,
        unnest(t1.tag_ids) as tag_id,
        t1.last_modified_at,
        t1.deleted_at

    from patients t1
),

final as (

    select

        {{ dbt_utils.generate_surrogate_key(['patient_id', 'tag_id']) }} as patient_tag_sk,
        t1.patient_id,
        t1.tag_id,
        t1.last_modified_at,
        t1.deleted_at

    from unnested t1

)

select * from final