with

encounters as (
    select * from {{ ref('stg_palette__encounters')}}
),

payments as (
    select * from {{ ref('stg_palette__payments')}}
),

consultation_tags_pivot as (
    select * from {{ ref('int_palette__consultation_tags_pivot')}}
),

hospital_members as (
    select * from {{ ref('stg_palette__hospital_members')}}
),

schedule_tags as (
    select * from {{ ref('stg_palette__schedule_tags')}}
),

patients as (
    select * from {{ ref("stg_palette__patients_seye")}}
),

visit_channels as (
    select * from {{ ref('int_palette__visit_channels')}}
),

final as (
    select

        encounters.encounter_id,
        encounters.hospital_id,
        payments.payment_id,
        encounters.patient_id,
        patients.patient_name,
        encounters.is_first_day,
        encounters.medical_treatment_at_utc,
        encounters.medical_treatment_at_utc at time zone 'Asia/Seoul' as medical_treatment_at_kst,
        schedule_tags.name as purpose_of_visit,
        encounters.claim_tag,
        encounters.attend_doctor_id,
        hospital_members.name as attend_doctor,

        payments.total_charge,
        payments.total_copayment,
        payments.nhis_charge,
        payments.total_patient_liability,
        payments.copayment_non_covered,
        payments.total_subsidy,
        payments.credit,
        payments.cash,
        payments.cash_via_bank_transfer,
        payments.cash_direct_payment,
        payments.cash_receipt,
        payments.prepayment,
        payments.discount,
        payments.discount_reasons,
        payments.total_paid,
        payments.total_paid_excluding_discount_and_prepayment,
        payments.remaining_patient_liability,
        payments.overpaid_amount,

        {{ dbt_utils.star(from=ref('int_palette__consultation_tags_pivot'), except=['encounter_id']) }},

        visit_channels.visit_channel

    from encounters
    left join consultation_tags_pivot
        on consultation_tags_pivot.encounter_id = encounters.encounter_id
    left join patients
        on patients.patient_id = encounters.patient_id
    left join schedule_tags
        on schedule_tags.schedule_tag_id = encounters.purpose_of_visit_id
    left join hospital_members
        on hospital_members.hospital_member_id = encounters.attend_doctor_id
    left join payments
        on payments.encounter_id = encounters.encounter_id
    left join visit_channels
        on visit_channels.encounter_id = encounters.encounter_id
)

select * from final
order by encounter_id


