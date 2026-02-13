{% macro _dbt_run_log_string_literal(value) -%}
    {%- if value is none -%}
        null
    {%- else -%}
        '{{ (value | string) | replace("'", "''") }}'
    {%- endif -%}
{%- endmacro %}


{% macro ensure_dbt_run_log_table() -%}
    {% do run_query("create schema if not exists meta") %}
    {% do run_query("""
        create table if not exists meta.dbt_run_log (
            invocation_id varchar primary key,
            run_started_at timestamptz not null,
            run_finished_at timestamptz,
            status varchar not null,
            target_name varchar,
            profile_name varchar,
            project_name varchar,
            created_at timestamptz not null,
            updated_at timestamptz not null
        )
    """) %}
{%- endmacro %}


{% macro log_dbt_run_metadata(results) -%}
    {% if results is none or results is undefined %}
        {{ return('select 1;') }}
    {% endif %}

    {% set ns = namespace(has_materialization=false) %}
    {% for result in results %}
        {% if result is not none and result.node is defined and result.status is defined %}
            {% if result.node.resource_type in ['model', 'seed', 'snapshot'] and result.status != 'skipped' %}
                {% set ns.has_materialization = true %}
            {% endif %}
        {% endif %}
    {% endfor %}

    {% if ns.has_materialization is false %}
        {{ return('select 1;') }}
    {% endif %}

    {% set has_error = (results | selectattr('status', 'equalto', 'error') | list | length) > 0 %}
    {% set has_fail = (results | selectattr('status', 'equalto', 'fail') | list | length) > 0 %}
    {% set run_status = 'failure' if (has_error or has_fail) else 'success' %}

    {% set started_at_value = run_started_at.isoformat() if run_started_at is not string else (run_started_at | string) %}
    {% set target_name_value = target.name if target is defined else none %}
    {% set profile_name_value = target.profile_name if target is defined and target.profile_name is defined else none %}
    {% set project_name_value = project_name if project_name is defined else none %}

    {% do ensure_dbt_run_log_table() %}
    {% set insert_sql %}
        insert into meta.dbt_run_log (
            invocation_id,
            run_started_at,
            run_finished_at,
            status,
            target_name,
            profile_name,
            project_name,
            created_at,
            updated_at
        ) values (
            {{ _dbt_run_log_string_literal(invocation_id) }},
            cast({{ _dbt_run_log_string_literal(started_at_value) }} as timestamptz),
            current_timestamp,
            {{ _dbt_run_log_string_literal(run_status) }},
            {{ _dbt_run_log_string_literal(target_name_value) }},
            {{ _dbt_run_log_string_literal(profile_name_value) }},
            {{ _dbt_run_log_string_literal(project_name_value) }},
            current_timestamp,
            current_timestamp
        )
    {% endset %}
    {% do run_query(insert_sql) %}

    {{ return('select 1;') }}
{%- endmacro %}
