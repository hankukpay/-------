with base_ads_insights as (
    select * from {{ ref('base_facebook_ads__ads_insights') }}
),

base_ads_accounts as (
    select * from {{ ref('base_facebook_ads__ads_accounts') }}
),

final as (
    select
        t2.business->>'id' as business_id,
        t2.business->>'name' as business_name,

        t1.account_id,
        t1.account_name,
        t1.campaign_id,
        t1.campaign_name,
        t1.adset_id,
        t1.adset_name,
        t1.ad_id,
        t1.ad_name,
        t1.date_start at time zone 'UTC' at time zone t2.timezone_name as date_start_tz,
        (t1.date_stop at time zone 'UTC' at time zone t2.timezone_name + interval '23:59:59.999999') as date_stop_tz,
        (t1.date_stop::date - t1.date_start::date) + 1 as time_increment_days,
        t1.reach,
        t1.impressions,
        t1.frequency,
        t1.clicks,
        t1.ctr,
        t1.unique_ctr,
        t1.cpc,
        t1.cpm,
        t1.cpp,
        t1.spend,
        t1.objective,
        t1.buying_type,
        (
            jsonb_path_query_first(
                t1.actions,
                '$[*] ? (@.action_type == "lead")'
            )->>'value'
        )::numeric as fb_action_lead_count,
        (
            jsonb_path_query_first(
                t1.conversions,
                '$[*] ? (@.action_type == "offsite_conversion.fb_pixel_custom.Submission")'
            )->>'value'
        )::numeric as fb_conversion_submission_count,
        (
            jsonb_path_query_first(
                t1.conversions,
                '$[*] ? (@.action_type == "offsite_conversion.fb_pixel_custom.RepeatedDB")'
            )->>'value'
        )::numeric as fb_conversion_repeated_db_count,
        t1.account_currency,
        t1.optimization_goal,
        t1.created_time,
        t1.updated_time

    from base_ads_insights t1
    left join base_ads_accounts t2 on t1.account_id = t2.account_id
)

select * from final
