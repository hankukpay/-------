

with source as (

    select * from {{ source('fdw_crmmarketing_prod__bitnami_wordpress', 'wp_latepoint_bookings') }}

),

renamed as (

    select
        "id" as "booking_id",
        "booking_code" as "submission_hash",
        "start_date",
        "end_date",
        "start_time",
        "end_time",
        "start_datetime_utc",
        "end_datetime_utc",
        "buffer_before",
        "buffer_after",
        "duration",
        "subtotal",
        "price" as booking_lead_price,
        "status",
        "payment_status",
        "customer_id",
        "service_id",
        "agent_id",
        "location_id",
        "total_attendies",
        "payment_method",
        "payment_portion",
        "ip_address",
        "source_id" as source_type,
        "source_url",
        "coupon_code",
        "coupon_discount",
        "customer_comment",
        "created_at",
        "updated_at",
        "last_status",
        "used_status_list",
        "client_ip_address",
        "client_user_agent",
        "fbc",
        "lead_id",
        "event_source_url",
        "created_at_gmt" as created_at_utc,
        "send_sms",
        "customer_request_added",
        "seye_send_google_sheet",
        "seye_google_contact",
        "tm_key"

    from source

),

final as (

    select

        booking_id,
        submission_hash,
        booking_lead_price,
        case status
            when 'approved' then '예약접수성공'
            when '타겟오류' then '타겟오류'
            when '본인이연락' then '본인이연락'
            when '재연락요청' then '재연락요청'
            when 'completed' then '내원성공'
            when '중복(7일)' then '중복(7일)'
            when 'pending' then '연락대기'
            when 'no_show' then '결번'
            else status
        end as booking_status,
        customer_id,
        service_id,
        agent_id,
        source_type,
        coalesce(tm_key, booking_id::varchar) as lead_matching_key,
        created_at_utc at time zone 'UTC' as created_at_utc

    from renamed

)


select * from final

