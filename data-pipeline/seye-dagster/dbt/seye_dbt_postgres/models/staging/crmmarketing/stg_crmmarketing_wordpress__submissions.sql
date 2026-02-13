with

base_submissions as (

    select * from {{ ref('base_crmmarketing_wordpress__wp_e_submissions') }}

),

base_submission_values as (

    select * from {{ ref('base_crmmarketing_wordpress__wp_e_submissions_values') }}

),

joined as (

    select

        submission_id,
        submission_hash,
        referer,
        title,
        user_ip,
        user_agent,
        created_at_utc,
        referer_utm_source,
        referer_utm_campaign,
        referer_utm_content,
        referer_campaign_ad,
        referer_ad_name,
        referer_utm_medium,
        referer_utm_id,
        referer_utm_term,
        referer_fbclid,
        referer_campaign_id,
        referer_adset_id,
        referer_ad_id,
        referer_placement,
        referer_site_source_name,

        input_name,
        input_campaign,
        input_agent,
        input_tel,
        input_agreement,
        input_source,
        input_memo,
        lead_id,
        input_ad_name,
        input_date,
        input_time,
        input_sex,
        input_year,
        input_month,
        input_day,
        input_message,
        input_email,
        input_preferred_contact_time,
        input_ad_id,
        input_placement,
        input_phonenumber,
        input_platform,
        input_birth,
        input_site_source_name,
        input_utm_campaign,
        input_utm_content,
        input_utm_medium,
        input_utm_source,
        input_utm_term

    from base_submissions
    left join base_submission_values
        using (submission_id)

)

select * from joined
