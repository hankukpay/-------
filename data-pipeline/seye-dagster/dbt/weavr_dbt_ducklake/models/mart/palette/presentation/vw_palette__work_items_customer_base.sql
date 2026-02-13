{{ config(
    schema='mart',
    materialized='view'
) }}

with

base as (
    select *
    from {{ ref('obt_palette__work_items_enriched_full') }}
    where deleted_at is null
        and coalesce(is_in_hospital, true) is true
),

final as (
    select
        b.work_item_sk,
        b.member_names_by_job_group,
        b.encounter_tag_fulls_by_top_level,
        b.patient_tag_fulls_by_top_level,
        b.hospital_id,

        b.treatment_at,
        b.patient_id as "환자번호",
        b.patient_name as "환자명",
        b.patient_tel_no as "대표 연락처",
        b.patient_address as "주소",
        b.introducer_patient_name as "소개자",
        b.chart_url as "차트 링크",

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

        b.code as "오더 코드",
        b.name_ko as "오더명",
        b.order_total_charge as "수납 금액",
        b.order_original_total_charge as "쿠폰 적용 전 금액",
        b.ticket_refund_amount as "티켓 환불 금액",
        case
            when b.is_taxable is true then '과세'
            when b.is_taxable is false then '비과세'
            else null
        end as "과세/비과세 구분",
        b.memo as "할 일 메모",
        case
            when b.is_coupon_used is null then null
            when b.is_coupon_used is true then 'Y'
            else 'N'
        end as "쿠폰 사용 여부",
        case
            when b.is_ticket_used is null then null
            when b.is_ticket_used is true then 'Y'
            else 'N'
        end as "티켓 사용 여부",

        case b.point_usage_status
            when 'full' then '전액사용'
            when 'partial' then '일부사용'
            else null
        end as "포인트 사용",
        case b.prepayment_usage_status
            when 'full' then '전액사용'
            when 'partial' then '일부사용'
            else null
        end as "선납금 사용"

    from base b
)

select * from final
