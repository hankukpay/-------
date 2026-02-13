with

encounters as (
    select * from {{ ref('stg_palette__encounters')}}
),

consultation_tags_pivot as (
    select * from {{ ref('int_palette__consultation_tags_pivot')}}
),

patient_tags_pivot as (
    select * from {{ ref('int_palette__patient_tags_pivot')}}
),

plans as (
    select * from {{ ref('int_palette__plans')}}
),

lead_matching_key_mapping as (
    select * from {{ ref('int_tm__lead_matching_key_to_plan_mapping') }}
),

lead_companion_plans as (
    select * from {{ ref('int_tm__lead_companion_plans') }}
),

joined as (

    select

        encounters.encounter_id,
        encounters.medical_treatment_at_utc,

        case
            when encounters.medical_treatment_at_utc <= date '2025-04-05' at time zone 'Asia/Seoul' then
                case
                    when plans.type = 'NAVER_PLAN' THEN 'NAVER'
                    when consultation_tags_pivot.tag_에이전시 IS NOT NULL THEN 'AGENCY'
                    when lead_matching_key_mapping.plan_id IS NOT NULL THEN 'TM'
                    when lead_companion_plans.plan_id IS NOT NULL THEN 'TM'
                    when plans.type = 'MEDIPASS_PLAN' AND plans.memo_first_line LIKE '📞%' THEN 'HOMEPAGE'
                    when patient_tags_pivot.tag_내원경로 LIKE '%강남언니%' THEN '강남언니'
                    when patient_tags_pivot.tag_내원경로 LIKE '%바비톡%' THEN '바비톡'
                    when patient_tags_pivot.tag_내원경로 LIKE '%여신티켓%' THEN '여신티켓'
                    when patient_tags_pivot.tag_내원경로 LIKE '%지인소개%' THEN '지인소개'
                    when patient_tags_pivot.tag_내원경로 LIKE '%워크인%' THEN '워크인'
                    when patient_tags_pivot.tag_내원경로 LIKE '%라인%' THEN 'LINE'
                    when patient_tags_pivot.tag_내원경로 LIKE '%위챗%' THEN 'WECHAT'
                    when patient_tags_pivot.tag_내원경로 LIKE '%쌰오홍슈%' THEN '샤오홍슈'
                    else 'CLINIC'
                end
            else
                case
                    when plans.type = 'NAVER_PLAN' THEN 'NAVER'
                    when consultation_tags_pivot.tag_에이전시 IS NOT NULL THEN 'AGENCY'
                    when lead_matching_key_mapping.plan_id IS NOT NULL THEN 'TM'
                    when lead_companion_plans.plan_id IS NOT NULL THEN 'TM'
                    when plans.type = 'MEDIPASS_PLAN' AND plans.memo_first_line LIKE '📞%' THEN 'HOMEPAGE'
                    when plans.type = 'PARTNER_PLAN' THEN
                        case (plans.plan_meta_type)
                            when 'RESERVE-WITH-GOOGLE' THEN 'Google'
                            when 'HOMEPAGE' THEN 'HOMEPAGE'
                            when 'RESERVE-WITH-KAKAO' THEN 'Kakao'
                            else 'Partner_Etc'
                        end
                    when consultation_tags_pivot.tag_내원경로 LIKE '%지인소개%' THEN '지인소개'
                    when consultation_tags_pivot.tag_내원경로 LIKE '%워크인%' THEN '워크인'
                    when consultation_tags_pivot.tag_내원경로 LIKE '%라인%' THEN 'LINE'
                    when consultation_tags_pivot.tag_내원경로 LIKE '%위챗%' THEN 'WECHAT'
                    when consultation_tags_pivot.tag_내원경로 LIKE '%샤오홍슈%' THEN '샤오홍슈'
                    when consultation_tags_pivot.tag_내원경로 LIKE '%강남언니%' THEN '강남언니'
                    when consultation_tags_pivot.tag_내원경로 LIKE '%바비톡%' THEN '바비톡'
                    when consultation_tags_pivot.tag_내원경로 LIKE '%여신티켓%' THEN '여신티켓'
                    WHEN consultation_tags_pivot.tag_내원경로 LIKE '%와츠앱_광고%' THEN '와츠앱_광고'
                    WHEN consultation_tags_pivot.tag_내원경로 LIKE '%와츠앱%' THEN '와츠앱'
                    else 'CLINIC'
                end
            end as visit_channel

    from encounters
    left join consultation_tags_pivot
        on encounters.encounter_id = consultation_tags_pivot.encounter_id
    left join patient_tags_pivot
        on encounters.patient_id = patient_tags_pivot.patient_id
    left join lateral (
        select *
        from plans
        where encounters.encounter_id = plans.encounter_id
        order by encounter_mapping_type = 'PLAN' desc
        limit 1
    ) plans on true
    left join lateral (
        select *
        from lead_matching_key_mapping
        where plans.plan_id = lead_matching_key_mapping.plan_id
        order by is_duplicated_by_agent_7days = false desc
        limit 1
    ) lead_matching_key_mapping on true
    left join lead_companion_plans
        on lead_companion_plans.plan_id = plans.plan_id
)

select * from joined
