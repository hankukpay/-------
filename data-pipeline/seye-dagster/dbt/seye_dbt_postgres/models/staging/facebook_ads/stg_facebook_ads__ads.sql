with base_ads as (
    select * from {{ ref('base_facebook_ads__ads') }}
),

final as (
    select

        ad_id,
        ad_name

    from base_ads
)

select * from final
