with notion_customers as (
    select * from {{ ref('stg_notion__palette_customers') }}
),

notion_contracts as (
    select * from {{ ref('stg_notion__palette_contracts') }}
),

joined as (
    select

        {{ dbt_utils.star(
            from=ref('stg_notion__palette_customers'),
            relation_alias='notion_customers',
            prefix='customers_' ) }},

        {{ dbt_utils.star(
            from=ref('stg_notion__palette_contracts'),
            relation_alias='notion_contracts',
            prefix='contracts_' ) }}

    from notion_customers
    left join notion_contracts on notion_contracts.id = any (notion_customers."고객 계약 정보")
)

select * from joined