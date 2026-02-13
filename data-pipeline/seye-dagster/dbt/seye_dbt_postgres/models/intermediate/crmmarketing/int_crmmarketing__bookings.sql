with

stg_bookings as (
    select * from {{ ref('stg_crmmarketing_wordpress__bookings') }}
),

stg_submissions as (
    select * from {{ ref('stg_crmmarketing_wordpress__submissions') }}
),

joined as (

    select

        submission_id,
        submission_hash,
        booking_id,
        customer_id,
        agent_id,
        service_id,
        booking_lead_price,
        booking_status,
        source_type,
        customer_name,
        customer_phone,
        submission_memo,
        agent_memo,
        agent_name,
        agent_email,
        service_name,
        notification_phone_numbers,
        lead_matching_key,
        is_duplicated_by_agent_7days,
        is_duplicated_by_agent_21days,
        is_duplicated_by_service_7days,
        is_globally_duplicated_7days,
        is_valid_phone_number,

        coalesce(referer_ad_id, input_ad_id) as ad_id,
        coalesce(referer_placement, input_placement) as placement,
        coalesce(referer_utm_source, input_utm_source) as utm_source,

        referer,
        title,
        user_ip,
        user_agent,
        stg_submissions.created_at_utc,
        lead_id,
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
        input_date,
        input_time,
        input_sex,
        input_year,
        input_month,
        input_day,
        input_memo,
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

    from stg_bookings
    left join stg_submissions
        using (submission_hash)

)

select * from joined

