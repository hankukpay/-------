{{ config(
    indexes = [
        {'columns': ['campaign_name']},
        {'columns': ['campaign_id', 'campaign_name']},
        {'columns': ['adset_id', 'adset_name']},
        {'columns': ['ad_id', 'ad_name']},
        {'columns': ['agent_id', 'agent_name']},
        {'columns': ['service_id', 'service_name']},
        {'columns': ['date_start_tz', 'campaign_name']},
        {'columns': ['date_start_tz', 'campaign_id']},
        {'columns': ['date_start_tz', 'adset_id']},
        {'columns': ['date_start_tz', 'ad_id']},
    ]
) }}
with

ads_insights as (
    select * from {{ ref('stg_facebook_ads__ads_insights') }}
),

conversions_daily as (
    select * from {{ ref('int_crmmarketing__conversions_daily') }}
),

agents as (
    select * from {{ ref('stg_crmmarketing_wordpress__agents') }}
),

services as (
    select * from {{ ref('stg_crmmarketing_wordpress__services') }}
),

final as (
    select
        -- 비즈니스 및 계정 식별 정보
        t1.business_id,                      -- 비즈니스 ID
        t1.business_name,                    -- 비즈니스 이름
        t1.account_id,                       -- 페이스북 광고 계정 ID
        t1.account_name,                     -- 페이스북 광고 계정 이름
        
        -- 캠페인 구조 정보
        t1.campaign_id,                      -- 캠페인 ID
        t1.campaign_name,                    -- 캠페인 이름
        t1.adset_id,                         -- 광고 세트 ID
        t1.adset_name,                       -- 광고 세트 이름
        t1.ad_id,                            -- 광고 ID
        t1.ad_name,                          -- 광고 이름

        -- 날짜 정보
        t1.date_start_tz,                    -- timestamptz 시작 날짜
        t1.time_increment_days,              -- 시간 증분(일 단위)
        extract(dow   from (t1.date_start_tz at time zone 'Asia/Seoul')) as day_of_week,   -- 요일(0=일요일, 6=토요일)
        extract(month from (t1.date_start_tz at time zone 'Asia/Seoul')) as month_of_year, -- 월(1-12)
        
        -- 에이전트 및 서비스 정보
        t2.agent_id,                          -- 에이전트 ID
        t3.agent_name,                        -- 에이전트 이름
        t2.service_id,                        -- 서비스 ID
        t4.service_name,                      -- 서비스 이름
        
        -- 기본 광고 성과 지표
        t1.reach,                            -- 도달 수(고유 사용자 수)
        t1.impressions,                      -- 노출 수(총 광고 표시 횟수)
        t1.frequency,                        -- 빈도(평균 노출 횟수)
        t1.clicks,                           -- 클릭 수
        t1.ctr,                              -- 클릭률(Click-Through Rate)
        t1.unique_ctr,                       -- 고유 클릭률
        t1.cpc,                              -- 클릭당 비용(Cost Per Click)
        t1.cpm,                              -- 1,000회 노출당 비용(Cost Per Mille)
        t1.cpp,                              -- 1,000명 도달당 비용(Cost Per Person)
        t1.spend,                            -- 총 광고 지출 비용
        
        -- 페이스북 전환 지표
        t1.fb_action_lead_count,             -- 페이스북에서 집계한 리드 수
        t1.fb_conversion_submission_count,   -- 페이스북에서 집계한 전환(제출) 수
        t1.fb_conversion_repeated_db_count,  -- 페이스북에서 집계한 반복 전환 수
        
        -- 광고 설정 정보
        t1.account_currency,                 -- 계정 통화
        t1.optimization_goal,                -- 최적화 목표
        t1.objective,                        -- 광고 목표
        t1.buying_type,                      -- 구매 유형

        -- 전환 지표
        t2.total_submissions,                -- 총 제출 수
        t2.valid_submissions,                -- 유효한 제출 수
        t2.duplicated_by_service_7days_count, -- 7일 내 서비스별 중복 수
        t2.duplicated_by_agent_7days_count,  -- 7일 내 에이전트별 중복 수
        t2.globally_duplicated_7days_count,  -- 7일 내 전체 중복 수
        t2.invalid_phone_number_count,       -- 유효하지 않은 전화번호 수
        t2.total_submissions_revenue,        -- 총 제출 수익
        t2.valid_submissions_revenue,        -- 유효한 제출 수익
        
        -- 성과 지표 - CPL(Cost Per Lead)
        case 
            when coalesce(t2.valid_submissions, 0) > 0 then t1.spend / t2.valid_submissions
            else null
        end as cpl_valid,                    -- 유효 리드당 비용
        
        case 
            when coalesce(t2.total_submissions, 0) > 0 then t1.spend / t2.total_submissions
            else null
        end as cpl_total,                    -- 총 리드당 비용
        
        -- 성과 지표 - 전환율
        case 
            when coalesce(t1.impressions, 0) > 0 then (t2.valid_submissions::float / t1.impressions) * 100
            else null
        end as conversion_rate_from_impressions, -- 노출 대비 전환율(%)
        
        case 
            when coalesce(t1.clicks, 0) > 0 then (t2.valid_submissions::float / t1.clicks) * 100
            else null
        end as conversion_rate_from_clicks,  -- 클릭 대비 전환율(%)
        
        -- 성과 지표 - 수익성
        case 
            when coalesce(t1.spend, 0) > 0 then (t2.valid_submissions_revenue / t1.spend) - 1
            else null
        end as roi_valid,                    -- 유효 리드 기준 투자 수익률(ROI)
        
        case 
            when coalesce(t1.spend, 0) > 0 then t2.valid_submissions_revenue / t1.spend
            else null
        end as roas_valid,                   -- 유효 리드 기준 광고 지출 대비 수익(ROAS)

        -- 품질 지표
        case 
            when coalesce(t2.total_submissions, 0) > 0 
            then (t2.valid_submissions::float / t2.total_submissions) * 100
            else null
        end as lead_quality_rate             -- 리드 품질률(유효 리드 / 총 리드)(%)

    from ads_insights t1
    left join conversions_daily t2
        on date_trunc('day', t1.date_start_tz at time zone 'Asia/Seoul')::date = t2.date_local_seoul
            and t1.ad_id::text = t2.ad_id
    left join agents t3 on t2.agent_id = t3.agent_id::text
    left join services t4 on t2.service_id = t4.service_id::text
)

select * from final
