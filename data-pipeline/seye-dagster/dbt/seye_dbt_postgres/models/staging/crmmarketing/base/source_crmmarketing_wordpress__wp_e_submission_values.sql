{{ config(
    indexes = [
        {'columns': ['id']},
    ],
    materialized='incremental',
    unique_key='id',
    incremental_strategy='merge',
    full_refresh=false,
) }}

with source as (

    select * from {{ source('fdw_crmmarketing_prod__bitnami_wordpress', 'wp_e_submissions_values') }}

    {% if is_incremental() %}
        where "id" > (select max("id") - 100 from {{ this }})
    {% endif %}

)

select * from source

