{% macro incremental_watermark(column='last_modified_at', interval='1 hour') %}
    coalesce(max({{ column }}), timestamp '1900-01-01') - interval '{{ interval }}'
{% endmacro %}

{% macro get_watermark_value(column='last_modified_at', interval='1 hour') %}
    {% if is_incremental() %}
        {% set query %}
            select {{ incremental_watermark(column, interval) }} from {{ this }}
        {% endset %}
        {% set result = run_query(query) %}
        {{ return(result.columns[0].values()[0]) }}
    {% else %}
        {{ return(none) }}
    {% endif %}
{% endmacro %}
