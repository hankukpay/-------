{% macro palette_source_scan(
    table_name,
    source_name='palette',
    pg_db_name='palette',
    updated_at_col='"updatedAt"',
    deleted_at_col='"deletedAt"'
) %}

    {% if target.type != 'duckdb' %}
        {{ exceptions.raise_compiler_error('palette_source_scan is DuckDB-only (dbt-duckdb)') }}
    {% endif %}

    {% set max_at = get_watermark_value() %}

    {% set inner_query %}
    select
        *,
        {% if deleted_at_col %}
            greatest({{ updated_at_col }}, {{ deleted_at_col }}) as last_modified_at
        {% else %}
            {{ updated_at_col }} as last_modified_at
        {% endif %}
    from {{ source(source_name, table_name) }}
    {% if is_incremental() and max_at is not none %}
        where {{ updated_at_col }} > '{{ max_at }}'
        {% if deleted_at_col %}
            or {{ deleted_at_col }} > '{{ max_at }}'
        {% endif %}
    {% endif %}
    {% endset %}

    select * from postgres_query('{{ pg_db_name }}', $$ {{ inner_query }} $$)

{% endmacro %}
