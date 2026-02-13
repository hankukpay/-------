{{ config(
    schema='mart',
    materialized='view'
) }}

with

base as (
    select *
    from {{ ref('obt_palette__prepayments_enriched_full') }}
    where deleted_at is null
        and origin_id is null
),

final as (
    select
        b.prepayment_sk,
        b.hospital_id,
        b.prepayment_id,
        b.encounter_id,

        b.patient_id as "환자번호",
        b.chart_url as "차트 바로가기 링크",

        b.patient_tag_fulls_by_top_level,
        b.patient_tag_fulls_by_top_level_map,
        b.patient_name as "환자명",
        b.patient_tel_no as "대표 연락처",
        b.patient_address as "주소",
        b.introducer_patient_name as "소개자",

        b.prepayment_timeline_at,
        b.payment_type_ko as "거래 유형",
        b.prepayment_in_amount as "선납금 입금 금액",
        b.prepayment_out_amount as "선납금 출금 금액",
        b.prepayment_delta as "선납금 증감"

    from base b
)

select * from final
