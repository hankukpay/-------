{{ config(
    schema='base',
    indexes = [
        {'columns': ['vaccination_order_id']},
        {'columns': ['last_modified_at']},
        {'columns': ['encounter_id']},
    ],
    materialized='incremental',
    unique_key='vaccination_order_id',
    incremental_strategy='merge'
) }}

with

source as (

    select * from {{ source('fdw_palette_prod__public', 'vaccination_order') }}

    {% if is_incremental() %}
        {% set max_at = run_query("select max(last_modified_at) - interval '1 hour' from " ~ this).columns[0].values()[0] %}
        where "updatedAt" > '{{ max_at }}' or "deletedAt" > '{{ max_at }}'
    {% endif %}

),

renamed as (
    select
        "hospitalId" as hospital_id,
        "id" as vaccination_order_id,
        "encounterId" as encounter_id,
        "vaccinationId" as vaccination_id,
        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        greatest("updatedAt", "deletedAt") as last_modified_at
    from source
)

select * from renamed