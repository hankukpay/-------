with

bookings as (
    select * from {{ ref('int_crmmarketing__bookings') }}
),

bookings_seye as (
    select * from {{ ref('int_crmmarketing__bookings_seye') }}
),

aggregate as (
    select
        date_trunc('day', t1.created_at_utc at time zone 'Asia/Seoul')::date as date_local_seoul,
        t1.ad_id,
        string_agg(distinct t1.agent_id::text, ',') as agent_id,
        string_agg(distinct t1.service_id::text, ',') as service_id,
        string_agg(distinct t1.utm_source, ',') as utm_source,
        count(*) filter (where t1.utm_source is not null) as utm_source_count,
        count(*) as total_submissions,
        count(*) filter (
            where (t1.agent_id = '16' and t2.seye_tm_is_valid_submission = true)
                or (t1.agent_id != '16' and t1.is_duplicated_by_service_7days = false and t1.is_valid_phone_number = true)
        ) as valid_submissions,
        count(*) filter (where t1.is_duplicated_by_service_7days) as duplicated_by_service_7days_count,
        count(*) filter (where t1.is_duplicated_by_agent_7days) as duplicated_by_agent_7days_count,
        count(*) filter (where t1.is_globally_duplicated_7days) as globally_duplicated_7days_count,
        count(*) filter (where t1.is_valid_phone_number = false) as invalid_phone_number_count,
        sum(t1.booking_lead_price) as total_submissions_revenue,
        sum(t1.booking_lead_price) filter (
            where (t1.agent_id = '16' and t2.seye_tm_is_valid_submission = true)
                or (t1.agent_id != '16' and t1.is_duplicated_by_service_7days = false and t1.is_valid_phone_number = true)
        ) as valid_submissions_revenue

    from bookings t1
    left join bookings_seye t2 on t1.booking_id = t2.booking_id
    group by date_local_seoul, t1.ad_id

)

select * from aggregate
