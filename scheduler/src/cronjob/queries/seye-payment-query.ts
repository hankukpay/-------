import { sql } from 'drizzle-orm';

export const seyePaymentQuery = sql`
select t1.encounter_id,
       t1.medical_treatment_at_kst                     as "진료일",
       t2.patient_name                                 as "환자명",
       t2.patient_id,
       t1.claim_tag                                    as "보험정보",
       t1.attend_doctor                                as "담당의",
       t1.purpose_of_visit                             as "방문목적",
       t1.total_charge                                 as "총 진료비",
       t1.total_copayment                              as "총 급여",
       t1.nhis_charge                                  as "공단급여",
       t1.total_patient_liability                      as "본인 부담금",
       t1.copayment_non_covered                        as "비급여",
       0                                               as "자보청구액",
       0                                               as "건강생활 유지비",
       0                                               as "산전 지원금",
       0                                               as "장애인 동반 의료비",
       0                                               as "HPV 지원금",
       0                                               as "코로나 지원금",
       0                                               as "특수질환 지원금",
       0                                               as "국가재난 의료비 지원금",
       0                                               as "장애인 지원금",
       0                                               as "1차 병원 만성질환 의료비 지원금",
       t1.credit                                       as "카드",
       t1.cash_direct_payment                          as "현금 창구수납",
       t1.cash_via_bank_transfer                       as "현금 계좌이체",
       t1.cash_receipt                                 as "현금 영수증 처리",
       t1.prepayment                                   as "선납금",
       t1.discount                                     as "할인금",
       t1.overpaid_amount                              as "환불금",
       t1.remaining_patient_liability                  as "미수금",
       t1.tag_관리                                       as "관리 태그",
       t1.tag_상담                                       as "상담 태그",
       t1.tag_에이전시                                     as "에이전시 태그",
       t1.tag_코디                                       as "코디 태그",
       array_to_string(array_remove(array [
                                        t1.tag_유입경로,
                                        t1.tag_보험진료,
                                        t1.tag_예약,
                                        t1.tag_워크인,
                                        t1."tag_인플루언서 소개",
                                        t1.tag_일본
                                        ], null), ',') as "기타 태그",
       t1.is_first_day                                 as "초진여부",
       t1.payment_id                                   as "payment_id",
       t1.attend_doctor_id                             as "attend_doctor_id",
       t1.visit_channel                                as "visit_channel"


from dbt.seye_encounters t1
         left join dbt.seye_patients t2 on t1.patient_id = t2.patient_id
order by t1.medical_treatment_at_utc
    `;
