{{ config(
    schema='mart',
    indexes = [
        {'columns': ['tag_id']},
        {'columns': ['last_modified_at']},
    ],
    materialized='incremental',
    unique_key='tag_id',
    incremental_strategy='merge'
) }}

with

tags as not materialized (
    select * from {{ ref('v2_stg_palette__tags') }}
    {% if is_incremental() %}
        where "last_modified_at" > (select max(last_modified_at) - interval '1 hour' from {{ this }})
    {% endif %}
),

final as (
    select
        t1.hospital_id,
        t1.tag_id,

        t1.type,
        t1.tag_full,
        t1.tag_parts,

        last_modified_at,
        deleted_at
    from tags t1
)

select * from final