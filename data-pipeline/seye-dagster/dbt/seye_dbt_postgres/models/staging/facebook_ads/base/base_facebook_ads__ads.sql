

with source as (

    select * from {{ source('dlt_facebook_ads', 'ads') }}

),

renamed as (

    select
        "id" as ad_id,
        "account_id",
        "updated_time",
        "created_time",
        "name" as ad_name,
        "status",
        "effective_status",
        "adset_id",
        "campaign_id",
        "creative",
        "targeting",
        "tracking_specs",
        "conversion_specs",
        "_dlt_load_id",
        "_dlt_id"

    from source

)

select * from renamed

