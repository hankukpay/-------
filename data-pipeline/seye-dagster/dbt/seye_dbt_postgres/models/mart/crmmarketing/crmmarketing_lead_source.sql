with 

bookings as (
    select * from {{ ref('int_crmmarketing__bookings') }}
),

facebook_ads as (
    select * from {{ ref('stg_facebook_ads__ads') }}
),

lead_matching_key_mapping as (
    select * from {{ ref('int_tm__lead_matching_key_to_plan_mapping') }}
),

lead_phone_mapping as (
    select * from {{ ref('int_tm__lead_phone_to_plan_mapping') }}
),

companion_plans as (
    select * from {{ ref('int_tm__lead_companion_plans') }}
),

plans as (
    select * from {{ ref('int_palette__plans') }}
),

payments as (
    select * from {{ ref('stg_palette__payments') }}
),

patients as (
    select * from {{ ref('seye_patients') }}
),

seye_tm_db_master as (
    select * from {{ ref('stg_seye_tm__db_master') }}
),

seye_tm_db_worksheet as (
    select * from {{ ref('stg_seye_tm__db_worksheet') }}
),

coalesce_mappings as (
    select

        coalesce(lead_matching_key_mapping.booking_id, lead_phone_mapping.booking_id) as booking_id,

        coalesce(lead_matching_key_mapping.plan_id, lead_phone_mapping.plan_id) as plan_id,

        case
            when lead_matching_key_mapping.booking_id is not null then 'KEY_MAPPING'
            else 'PHONE_MAPPING'
        end as mapping_type

    from lead_matching_key_mapping
        full join lead_phone_mapping
            on lead_matching_key_mapping.booking_id = lead_phone_mapping.booking_id

),

union_all_mappings as (
    select
        booking_id::varchar,
        plan_id,
        mapping_type
    from coalesce_mappings

    union all

    select
        lead_matching_key as booking_id,
        plan_id,
        'COMPANION' as mapping_type

    from companion_plans
),

final as (
    select
        coalesce(t1.booking_id::varchar, t2.booking_id) as lead_id,
        t3.encounter_id,

        -- 날짜 정보
        coalesce(t1.created_at_utc, t7.created_at_tz) as created_at_utc,

        -- 담당자 및 서비스 정보
        coalesce(t1.agent_name, '세예의원') as agent,  -- 소영쌤 요청: null일 경우 세예의원으로 입력
        coalesce(t1.service_name, t7.campaign_name) as service,
        t1.booking_lead_price as price,
        
        -- 예약 상태 및 출처 정보
        t1.booking_status,
        coalesce(t1.source_type, t7.campaign_src) as source_type,
        
        -- 고객 정보
        t1.customer_name,
        t1.customer_phone,
        
        -- 마케팅 정보
        t4.ad_name as meta_ad_name,
        t1.utm_source,

        t3.status_ko as plan_status_ko,
        t3.start_at_utc at time zone 'Asia/Seoul' as plan_start_at_kst,
        t5.total_paid_excluding_discount_and_prepayment::bigint as payment_excluding_discount_and_prepayment,
        t2.mapping_type as lead_mapping_type,
        t6.total_visits,
        t6.payment_total,

        t8.status as tm_status


    from bookings t1
    full join union_all_mappings t2
        on t1.booking_id::varchar = t2.booking_id
    left join plans t3
        on t2.plan_id = t3.plan_id
    left join facebook_ads t4
        on t1.ad_id = t4.ad_id
    left join payments t5
        on t3.encounter_id = t5.encounter_id
    left join patients t6
        on t3.patient_id = t6.patient_id
    left join seye_tm_db_master t7
        on t2.booking_id = t7.booking_id
    left join seye_tm_db_worksheet t8
        on t1.booking_id::varchar = t8.booking_id

)

select * from final
