

with source as (

    select * from {{ source('dlt_facebook_ads', 'ads_insights') }}

),

renamed as (

    select
        "campaign_id",
        "adset_id",
        "ad_id",
        "date_start",
        "date_stop",
        "reach",
        "impressions",
        "frequency",
        "clicks",
        "unique_clicks",
        "ctr",
        "unique_ctr",
        "cpc",
        "cpm",
        "cpp",
        "spend",
        "objective",
        "campaign_name",
        "ad_name",
        "cost_per_unique_inline_link_click",
        "outbound_clicks",
        "account_name",
        "buying_type",
        "created_time",
        "inline_link_clicks",
        "cost_per_inline_post_engagement",
        "account_currency",
        "adset_name",
        "conversions",
        "updated_time",
        "actions",
        "cost_per_inline_link_click",
        "account_id",
        "cost_per_conversion",
        "optimization_goal",
        "inline_post_engagement",
        "inline_link_click_ctr",
        "social_spend",
        "website_ctr",
        "cost_per_unique_click",
        "_dlt_load_id",
        "_dlt_id"

    from source

)

select * from renamed

