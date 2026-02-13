{# 
  매크로: get_notion_property_types
  설명: Notion 데이터베이스에서 모든 속성의 이름과 타입을 추출합니다
  파라미터:
    - table_ref: 속성을 추출할 테이블 참조
    - json_column: 속성이 저장된 JSON 컬럼명 (기본값: 'properties')
  반환: 속성 이름과 타입 정보가 담긴 배열
#}
{% macro get_notion_property_types(table_ref, json_column='properties') %}
    {% set query %}
        SELECT DISTINCT
            key AS property_name,
            value->>'type' AS property_type
        FROM {{ table_ref }},
             jsonb_each({{ json_column }})
        WHERE {{ json_column }} IS NOT NULL
    {% endset %}

    {% set results = run_query(query) %}

    {% if execute %}
        {% set property_types = [] %}
        {% for row in results %}
            {% do property_types.append({'property_name': row[0], 'property_type': row[1]}) %}
        {% endfor %}
        {{ return(property_types) }}
    {% else %}
        {{ return([]) }}
    {% endif %}
{% endmacro %}


{# 
  매크로: flatten_notion_properties
  설명: Notion API로부터 가져온 JSON 속성을 관계형 테이블 형태로 변환합니다
  파라미터:
    - table_ref: 변환할 테이블 참조
    - json_column: 속성이 저장된 JSON 컬럼명 (기본값: 'properties')
  반환: 변환된 데이터가 포함된 CTE
#}
{% macro flatten_notion_properties(table_ref, json_column='properties') %}
    {% for pt in get_notion_property_types(table_ref, json_column) %}
        {% if pt.property_type == 'button' %}
            NULL as "{{ pt.property_name }}"
        {% elif pt.property_type == 'title' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'title' IS NULL
                THEN NULL
                WHEN jsonb_array_length({{ json_column }}->'{{ pt.property_name }}'->'title') = 0
                THEN NULL
                ELSE {{ json_column }}->'{{ pt.property_name }}'->'title'->0->>'plain_text'
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'select' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'select' IS NULL
                THEN NULL
                ELSE {{ json_column }}->'{{ pt.property_name }}'->'select'->>'name'
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'date' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'date' IS NULL
                THEN NULL
                ELSE ({{ json_column }}->'{{ pt.property_name }}'->'date'->>'start')::date
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'number' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'number' IS NULL
                THEN NULL
                WHEN {{ json_column }}->'{{ pt.property_name }}'->'number' = 'null'::jsonb
                THEN NULL
                ELSE ({{ json_column }}->'{{ pt.property_name }}'->'number')::numeric
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'checkbox' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'checkbox' IS NULL
                THEN NULL
                ELSE ({{ json_column }}->'{{ pt.property_name }}'->'checkbox')::BOOLEAN
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'rich_text' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'rich_text' IS NULL
                THEN NULL
                WHEN jsonb_array_length({{ json_column }}->'{{ pt.property_name }}'->'rich_text') = 0
                THEN NULL
                ELSE {{ json_column }}->'{{ pt.property_name }}'->'rich_text'->0->>'plain_text'
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'multi_select' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'multi_select' IS NULL
                THEN NULL
                WHEN jsonb_array_length({{ json_column }}->'{{ pt.property_name }}'->'multi_select') = 0
                THEN NULL
                ELSE (
                    SELECT COALESCE(array_agg(ms->>'name'), NULL)
                    FROM jsonb_array_elements({{ json_column }}->'{{ pt.property_name }}'->'multi_select') ms
                    WHERE ms->>'name' IS NOT NULL
                )
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'created_time' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'created_time' IS NULL
                THEN NULL
                ELSE ({{ json_column }}->'{{ pt.property_name }}'->'created_time'->>'start')::timestamptz
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'last_edited_time' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'last_edited_time' IS NULL
                THEN NULL
                ELSE ({{ json_column }}->'{{ pt.property_name }}'->'last_edited_time'->>'start')::timestamptz
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'people' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'people' IS NULL
                THEN NULL
                WHEN jsonb_array_length({{ json_column }}->'{{ pt.property_name }}'->'people') = 0
                THEN NULL
                ELSE (
                    SELECT COALESCE(array_agg(COALESCE(p->>'name', p->>'id')), NULL)
                    FROM jsonb_array_elements({{ json_column }}->'{{ pt.property_name }}'->'people') p
                )
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'relation' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'relation' IS NULL
                THEN NULL
                WHEN jsonb_array_length({{ json_column }}->'{{ pt.property_name }}'->'relation') = 0
                THEN NULL
                ELSE (
                    SELECT COALESCE(array_agg(r->>'id'), NULL)
                    FROM jsonb_array_elements({{ json_column }}->'{{ pt.property_name }}'->'relation') r
                )
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'url' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'url' IS NULL
                THEN NULL
                ELSE {{ json_column }}->'{{ pt.property_name }}'->'url'::text
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'email' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'email' IS NULL
                THEN NULL
                ELSE {{ json_column }}->'{{ pt.property_name }}'->'email'::text
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'phone_number' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'phone_number' IS NULL
                THEN NULL
                ELSE {{ json_column }}->'{{ pt.property_name }}'->'phone_number'::text
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'status' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'status' IS NULL
                THEN NULL
                ELSE {{ json_column }}->'{{ pt.property_name }}'->'status'->>'name'
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'last_edited_by' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'last_edited_by' IS NULL
                THEN NULL
                ELSE COALESCE(
                    {{ json_column }}->'{{ pt.property_name }}'->'last_edited_by'->>'name',
                    {{ json_column }}->'{{ pt.property_name }}'->'last_edited_by'->>'id'
                )
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'created_by' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'created_by' IS NULL
                THEN NULL
                ELSE COALESCE(
                    {{ json_column }}->'{{ pt.property_name }}'->'created_by'->>'name',
                    {{ json_column }}->'{{ pt.property_name }}'->'created_by'->>'id'
                )
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'formula' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'formula' IS NULL
                THEN NULL
                WHEN {{ json_column }}->'{{ pt.property_name }}'->'formula'->>'type' = 'string'
                THEN {{ json_column }}->'{{ pt.property_name }}'->'formula'->>'string'
                WHEN {{ json_column }}->'{{ pt.property_name }}'->'formula'->>'type' = 'number'
                THEN
                    CASE
                        WHEN {{ json_column }}->'{{ pt.property_name }}'->'formula'->'number' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'formula'->'number' = 'null'::jsonb
                        THEN NULL
                        ELSE ({{ json_column }}->'{{ pt.property_name }}'->'formula'->'number')::text
                    END
                WHEN {{ json_column }}->'{{ pt.property_name }}'->'formula'->>'type' = 'boolean'
                THEN ({{ json_column }}->'{{ pt.property_name }}'->'formula'->'boolean')::text
                WHEN {{ json_column }}->'{{ pt.property_name }}'->'formula'->>'type' = 'date'
                THEN ({{ json_column }}->'{{ pt.property_name }}'->'formula'->'date'->>'start')::text
                ELSE NULL
            END AS "{{ pt.property_name }}"
        {% elif pt.property_type == 'rollup' %}
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'rollup' IS NULL
                THEN NULL
                WHEN {{ json_column }}->'{{ pt.property_name }}'->'rollup'->>'type' = 'number'
                THEN
                    CASE
                        WHEN {{ json_column }}->'{{ pt.property_name }}'->'rollup'->'number' IS NULL OR {{ json_column }}->'{{ pt.property_name }}'->'rollup'->'number' = 'null'::jsonb
                        THEN NULL
                        ELSE ({{ json_column }}->'{{ pt.property_name }}'->'rollup'->'number')::text
                    END
                WHEN {{ json_column }}->'{{ pt.property_name }}'->'rollup'->>'type' = 'date'
                THEN {{ json_column }}->'{{ pt.property_name }}'->'rollup'->'date'->>'start'
                WHEN {{ json_column }}->'{{ pt.property_name }}'->'rollup'->>'type' = 'array'
                THEN
                    CASE
                        WHEN jsonb_array_length({{ json_column }}->'{{ pt.property_name }}'->'rollup'->'array') = 0
                        THEN NULL
                        ELSE (
                            SELECT COALESCE(string_agg(
                                CASE
                                    WHEN item->>'type' = 'title' THEN item->'title'->0->>'plain_text'
                                    WHEN item->>'type' = 'rich_text' THEN item->'rich_text'->0->>'plain_text'
                                    WHEN item->>'type' = 'select' THEN item->'select'->>'name'
                                    WHEN item->>'type' = 'number' THEN (item->'number')::text
                                    WHEN item->>'type' = 'checkbox' THEN (item->'checkbox')::text
                                    WHEN item->>'type' = 'date' THEN item->'date'->>'start'
                                    WHEN item->>'type' = 'people' THEN (
                                        SELECT COALESCE(string_agg(COALESCE(p->>'name', p->>'id'), ', '), NULL)
                                        FROM jsonb_array_elements(item->'people') p
                                    )
                                    WHEN item->>'type' = 'multi_select' THEN (
                                        SELECT COALESCE(string_agg(ms->>'name', ', '), NULL)
                                        FROM jsonb_array_elements(item->'multi_select') ms
                                        WHERE ms->>'name' IS NOT NULL
                                    )
                                    ELSE {{ json_column }}->>'{{ pt.property_name }}'::text
                                END
                            , ', '), NULL)
                            FROM jsonb_array_elements({{ json_column }}->'{{ pt.property_name }}'->'rollup'->'array') item
                        )
                    END
                ELSE {{ json_column }}->>'{{ pt.property_name }}'::text
            END AS "{{ pt.property_name }}"
        {% else %}
            -- 기타 유형은 JSON 텍스트로 변환, NULL 처리 포함
            CASE
                WHEN {{ json_column }} IS NULL OR {{ json_column }}->'{{ pt.property_name }}' IS NULL
                THEN NULL
                ELSE {{ json_column }}->'{{ pt.property_name }}'::TEXT
            END AS "{{ pt.property_name }}"
        {% endif %}
        {% if not loop.last %},{% endif %}
    {% endfor %}
{% endmacro %}

