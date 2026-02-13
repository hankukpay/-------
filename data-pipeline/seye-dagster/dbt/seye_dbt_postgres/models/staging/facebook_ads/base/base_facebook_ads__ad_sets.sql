

with source as (

    select * from {{ source('dlt_facebook_ads', 'ad_sets') }}

),

renamed as (

    select
        "id",
        "account_id",
        "updated_time",
        "created_time",
        "name",
        "status",
        "effective_status",
        "attribution_spec",
        "billing_event",
        "campaign_attribution",
        "campaign_id",
        "destination_type",
        "start_time",
        "lifetime_imps",
        "max_budget_spend_percentage",
        "min_budget_spend_percentage",
        "multi_optimization_goal_weight",
        "optimization_goal",
        "optimization_sub_event",
        "targeting",
        "_dlt_load_id",
        "_dlt_id",
        "bid_strategy",
        "daily_budget",
        "lifetime_budget",
        "end_time",
        "promoted_object",
        "bid_amount",
        "adset_schedule",
        "lifetime_spend_cap"

    from source

)

select * from renamed

