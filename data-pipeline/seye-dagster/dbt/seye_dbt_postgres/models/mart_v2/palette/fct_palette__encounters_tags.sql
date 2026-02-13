{{ config(
    schema='mart',
    indexes = [
        {'columns': ['encounter_id, tag_id']},
        {'columns': ['encounter_tag_sk']},
        {'columns': ['last_modified_at']},
    ],
    materialized='incremental',
    unique_key='encounter_tag_sk',
    incremental_strategy='merge'
) }}

with

encounters as not materialized (
    select * from {{ ref('v2_stg_palette__encounters') }}
    {% if is_incremental() %}
        where "last_modified_at" > (select max(last_modified_at) - interval '1 hour' from {{ this }})
    {% endif %}
),

unnested as (
    select

        t1.encounter_id,
        unnest(t1.tag_ids) as tag_id,
        t1.last_modified_at,
        t1.deleted_at

    from encounters t1
),

final as (

    select

        {{ dbt_utils.generate_surrogate_key(['encounter_id', 'tag_id']) }} as encounter_tag_sk,
        t1.encounter_id,
        t1.tag_id,
        t1.last_modified_at,
        t1.deleted_at

    from unnested t1

)

select * from final