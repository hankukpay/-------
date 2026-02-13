WITH tm_encounters AS (
    SELECT DISTINCT b.encounter_id
    FROM dbt.seye_encounters AS se
    JOIN dbt.tm_booking_stats AS b ON se.encounter_id = b.encounter_id
    WHERE b.lead_mapping_type IN ('KEY_MAPPING', 'COMPANION')
)
SELECT
    TO_CHAR(se.medical_treatment_at_kst, 'YYYY-MM') AS month,

    -- Funnel classification
    CASE
        WHEN DATE(se.medical_treatment_at_kst) <= '2025-04-05' THEN
            CASE
                WHEN p.type = 'NAVER_PLAN' THEN 'NAVER'
                WHEN se.tag_에이전시 IS NOT NULL THEN 'AGENCY'
                WHEN b.encounter_id IS NOT NULL THEN 'TM'
                WHEN p.type = 'MEDIPASS_PLAN' AND p.memo_first_line LIKE '📞%' THEN 'HOMEPAGE'
                WHEN sp.tag_내원경로 LIKE '%강남언니%' THEN '강남언니'
                WHEN sp.tag_내원경로 LIKE '%바비톡%' THEN '바비톡'
                WHEN sp.tag_내원경로 LIKE '%여신티켓%' THEN '여신티켓'
                WHEN sp.tag_내원경로 LIKE '%지인소개%' THEN '지인소개'
                WHEN sp.tag_내원경로 LIKE '%워크인%' THEN '워크인'
                WHEN sp.tag_내원경로 LIKE '%라인%' THEN 'LINE'
                WHEN sp.tag_내원경로 LIKE '%위챗%' THEN 'WECHAT'
                WHEN sp.tag_내원경로 LIKE '%쌰오홍슈%' THEN '샤오홍슈'
                ELSE 'CLINIC'
            END
        ELSE
            CASE
                WHEN p.type = 'NAVER_PLAN' THEN 'NAVER'
                WHEN se.tag_에이전시 IS NOT NULL THEN 'AGENCY'
                WHEN b.encounter_id IS NOT NULL THEN 'TM'
                WHEN p.type = 'MEDIPASS_PLAN' AND p.memo_first_line LIKE '📞%' THEN 'HOMEPAGE'
                WHEN p.type = 'PARTNER_PLAN' THEN
                    CASE (p.meta->>'type')
                        WHEN 'RESERVE-WITH-GOOGLE' THEN 'Google'
                        WHEN 'HOMEPAGE' THEN 'HOMEPAGE'
                        WHEN 'RESERVE-WITH-KAKAO' THEN 'Kakao'
                        ELSE 'Partner_Etc'
                    END
                WHEN se.tag_내원경로 LIKE '%지인소개%' THEN '지인소개'
                WHEN se.tag_내원경로 LIKE '%워크인%' THEN '워크인'
                WHEN se.tag_내원경로 LIKE '%라인%' THEN 'LINE'
                WHEN se.tag_내원경로 LIKE '%위챗%' THEN 'WECHAT'
                WHEN se.tag_내원경로 LIKE '%샤오홍슈%' THEN '샤오홍슈'
                WHEN se.tag_내원경로 LIKE '%강남언니%' THEN '강남언니'
                WHEN se.tag_내원경로 LIKE '%바비톡%' THEN '바비톡'
                WHEN se.tag_내원경로 LIKE '%여신티켓%' THEN '여신티켓'
                WHEN se.tag_내원경로 LIKE '%와츠앱_광고%' THEN '와츠앱_광고'
                WHEN se.tag_내원경로 LIKE '%와츠앱%' THEN '와츠앱'
                ELSE 'CLINIC'
            END
    END AS funnel,
    sp.tag_국적 AS nationality,
    CASE WHEN is_first_day THEN '신환' ELSE '구환' END AS new_patient,

    -- Aggregates
    COUNT(se.encounter_id) AS count,
    SUM(CASE WHEN se.total_paid_excluding_discount_and_prepayment > 0 THEN 1 ELSE 0 END) AS p_count,
    TO_CHAR(SUM(se.total_paid_excluding_discount_and_prepayment), 'FM999,999,999,999') AS payment

FROM dbt.seye_encounters AS se
LEFT JOIN dbt.base_palette__plan AS p ON se.encounter_id = p.encounter_id
LEFT JOIN tm_encounters AS b ON se.encounter_id = b.encounter_id
LEFT JOIN dbt.seye_patients AS sp ON se.patient_id = sp.patient_id

WHERE DATE(se.medical_treatment_at_kst) <= CURRENT_DATE

GROUP BY 1, 2, 3, 4
ORDER BY month DESC;
