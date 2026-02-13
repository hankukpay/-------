with

bookings as (
    select * from {{ ref("int_crmmarketing__bookings_seye") }}
),

plans as (
    select * from {{ ref('int_palette__plans') }}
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

payments as (
    select * from {{ ref('stg_palette__payments') }}
),

hospital_members as (
    select * from {{ ref('stg_palette__hospital_members') }}
),

encounters as (
    select * from {{ ref('stg_palette__encounters') }}
),

patients as (
    select * from {{ ref("stg_palette__patients_seye") }}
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

canceled_by as (
    select

        plans.plan_id,
        plans.canceled_by_member_id,
        hospital_members.name as canceled_by_member_name

    from plans
    left join hospital_members
        on plans.canceled_by_member_id = hospital_members.hospital_member_id::varchar
    where canceled_by_member_id is not null
),

match_patient as (
    select

        plans.plan_id,
        patients.patient_id,
        patients.patient_name,
        patients.patient_type

    from plans
    left join patients
        on plans.patient_id = patients.patient_id
    where plans.patient_id is not null
),

joined as (

    select

        coalesce(t1.booking_id::varchar, t2.booking_id) as lead_id,
        t1.agent_name as advertiser_name,
        t1.service_name as ad_contract_name,
        t1.submission_hash as lead_submission_hash,
        t1.booking_lead_price::bigint as lead_price,
        t1.source_type as lead_source_type,
        t1.customer_name as lead_customer_name,
        t1.customer_phone as lead_customer_phone,
        t1.submission_memo as lead_submission_memo,
        t1.lead_matching_key as lead_matching_key,
        case when t1.is_duplicated_by_agent_7days
            then '중복(7일)'
            else t1.booking_status
        end as lead_status,
        t1.is_duplicated_by_agent_7days as lead_is_duplicated_by_agent_7days,
        t1.is_duplicated_by_agent_21days as lead_is_duplicated_by_agent_21days,
        t1.is_duplicated_by_service_7days as lead_is_duplicated_by_service_7days,
        t1.is_globally_duplicated_7days as lead_is_globally_duplicated_7days,
        t1.title as lead_title,
        t1.user_ip as lead_user_ip,
        t1.referer_utm_source as lead_referer_utm_source,
        t1.referer_utm_campaign as lead_referer_utm_campaign,
        t1.referer_utm_content as lead_referer_utm_content,
        t1.referer_campaign_ad as lead_referer_campaign_ad,
        t1.referer_ad_name as lead_referer_ad_name,
        t1.referer_utm_medium as lead_referer_utm_medium,
        t1.referer_utm_id as lead_referer_utm_id,
        t1.referer_utm_term as lead_referer_utm_term,
        t1.referer_fbclid as lead_referer_fbclid,
        t1.created_at_utc as lead_created_at_utc,
        t1.created_at_utc at time zone 'Asia/Seoul' as lead_created_at_kst,

        t2.mapping_type as lead_mapping_type,

        t3.hospital_id as hospital_id,
        t3.plan_id as plan_id,
        t3.patient_phone as plan_patient_phone,
        t3.patient_name as plan_patient_name,
        t3.status as plan_status,
        t3.status_ko as plan_status_ko,
        t3.memo_meta_key as plan_memo_meta_key,
        t3.memo_meta_value as plan_memo_meta_value,
        t3.start_at_utc as plan_start_at_utc,
        t3.start_at_utc at time zone 'Asia/Seoul' as plan_start_at_kst,
        t3.created_at_utc as plan_created_at_utc,
        t3.created_at_utc at time zone 'Asia/Seoul' as plan_created_at_kst,
        t3.cancel_is_no_show as plan_cancel_is_no_show,
        t3.cancel_reason as plan_cancel_reason,
        t3.canceled_at_utc as plan_canceled_at_utc,
        t3.canceled_at_utc at time zone 'Asia/Seoul' as plan_canceled_at_kst,
        t3.canceled_by_member_id as plan_canceled_by_member_id,
        t6.canceled_by_member_name as plan_canceled_by_member_name,

        t7.patient_id,
        t7.patient_name,
        t7.patient_type,
        t3.encounter_id,
        t3.encounter_mapping_type,
        t4.medical_treatment_at_utc,
        t4.medical_treatment_at_utc at time zone 'Asia/Seoul' as medical_treatment_at_kst,
        t5.payment_id,
        t5.total_charge as payment_total_charge,
        t5.nhis_charge as payment_nhis_charge,
        t5.total_patient_liability as payment_total_patient_charge,

        t5.cash::bigint as payment_cash,
        t5.credit::bigint as payment_credit,
        t5.discount::bigint as payment_discount,
        t5.prepayment::bigint as payment_prepayment,
        t5.cash_via_bank_transfer::bigint as payment_cash_via_bank_transfer,
        t5.cash_direct_payment::bigint as payment_cash_direct_payment,
        t5.cash_receipt::bigint as payment_cash_receipt,
        t5.discount_reasons as payment_discount_reasons,
        t5.total_paid::bigint as payment_total_paid,
        t5.total_paid_excluding_discount_and_prepayment::bigint as payment_total_paid_excluding_discount_and_prepayment,

        t5.total_subsidy::bigint as payment_total_subsidy,

        t5.remaining_patient_liability::bigint as payment_remaining_patient_liability,
        t5.overpaid_amount::bigint as payment_overpaid_amount

    from bookings t1
    full join union_all_mappings t2
        on t1.booking_id::varchar = t2.booking_id
    left join plans t3
        on t2.plan_id = t3.plan_id
    left join encounters t4
        on t3.encounter_id = t4.encounter_id
    left join payments t5
        on t3.encounter_id = t5.encounter_id
    left join canceled_by t6
        on t3.plan_id = t6.plan_id
    left join match_patient t7
        on t3.plan_id = t7.plan_id
)

select * from joined
order by lead_id
