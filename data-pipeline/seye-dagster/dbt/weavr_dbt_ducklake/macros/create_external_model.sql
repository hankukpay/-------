{% macro create_external_model(parent_model_name) %}

{{
    config(
        materialized = 'external',
        location = var('data_dir') ~ '/' ~ parent_model_name ~ '.parquet'
    )
}}

select * from {{ ref(parent_model_name) }}

{% endmacro %}