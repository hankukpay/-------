with bookings as (
    select * from {{ ref('int_crmmarketing__bookings') }}
),

final as (
    select
        booking_id,
        agent_name as "광고주",
        service_name as "광고상품",
        created_at_utc as created_at_tz,
        customer_name as "이름",
        customer_phone as "연락처",
        booking_lead_price as "단가",
        case
            when is_valid_phone_number = false then '결번'
            when is_duplicated_by_service_7days = true then '중복(7일)'
            else '연락대기'
        end as "상태",
        submission_memo as "요청사항"
    from bookings
)

select * from final