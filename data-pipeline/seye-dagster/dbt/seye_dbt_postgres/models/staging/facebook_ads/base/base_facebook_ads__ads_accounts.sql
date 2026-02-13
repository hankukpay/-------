

with source as (

    select * from {{ source('dlt_facebook_ads', 'ads_accounts') }}

),

renamed as (

    select
        "id",
        "account_id",
        "account_status",
        "age",
        "amount_spent",
        "balance",
        "business",
        "created_time",
        "currency",
        "disable_reason",
        "min_campaign_group_spend_cap",
        "min_daily_budget",
        "name",
        "owner",
        "spend_cap",
        "_dlt_load_id",
        "_dlt_id",
        "timezone_id",
        "timezone_name",
        "timezone_offset_hours_utc"

    from source

)

select * from renamed

