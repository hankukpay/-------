

with source as (

    select * from {{ source('dlt_facebook_ads', 'campaigns') }}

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
        "bid_strategy",
        "buying_type",
        "daily_budget",
        "objective",
        "start_time",
        "_dlt_load_id",
        "_dlt_id",
        "stop_time",
        "spend_cap",
        "lifetime_budget"

    from source

)

select * from renamed

