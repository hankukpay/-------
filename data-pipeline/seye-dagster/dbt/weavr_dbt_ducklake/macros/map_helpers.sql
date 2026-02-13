{% macro map_from_struct_list(struct_list_expr, key_field, value_field) %}
    map_from_entries(
        list_transform(
            coalesce(
                {{ struct_list_expr }},
                []
            ),
            x -> struct_pack(k := x.{{ key_field }}, v := x.{{ value_field }})
        )
    )
{% endmacro %}
