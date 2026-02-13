{{ config(
    schema='mart',
    materialized='view'
) }}

with

base as (
    select *
    from {{ ref('obt_palette__encounters_enriched_full') }}
    where deleted_at is null
),

final as (
    select
        b.encounter_sk,
        b.hospital_id,
        b.encounter_id,
        b.patient_id as "환자번호",
        b.chart_url as "차트 링크",

        b.patient_tag_fulls_by_top_level,
        b.patient_tag_fulls_by_top_level_map,
        b.patient_name as "환자명",
        b.patient_tel_no as "대표 연락처",
        b.patient_address as "주소",
        b.introducer_patient_name as "소개자",

        b.treatment_at,
        b.encounter_tag_fulls_by_top_level,
        b.encounter_tag_fulls_by_top_level_map,
        case b.claim_type
            when 'CAR_INSURANCE' then '자동차보험'
            when 'NHIS_INSURANCE' then '건강보험'
            when 'NONE' then '비보험'
            else b.claim_type
        end as "보험정보",
        b.doctor_name as "담당의",
        b.visit_purpose_name as "방문목적",
        b.purpose_of_visit_detail as "세부목적",
        case
            when b.is_first_visit is true then '신환'
            when b.is_first_visit is false then '구환'
            else null
        end as "신환/구환",

        b.point_use_amount as "포인트 사용 금액",
        b.point_charge_amount as "포인트 충전 금액",
        b.point_refund_amount as "포인트 환불 금액",
        b.ticket_purchase_amount as "티켓 구매 금액",
        b.ticket_refund_amount as "티켓 환불 금액"

    from base b
)

select * from final
