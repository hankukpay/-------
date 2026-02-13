with

patients as (
    select * from {{ ref("stg_palette__patients_seye") }}
),

patient_tags_pivot as (
    select * from {{ ref('int_palette__patient_tags_pivot') }}
),

prepayments as (
    select * from {{ ref('stg_palette__prepayments') }}
),

payments as (
    select * from {{ ref('stg_palette__payments') }}
),

encounters as (
    select * from {{ ref('stg_palette__encounters') }}
),

add_introducer as (
    select
        t1.*,

        t2.patient_name       as introducer_patient_name,
        t2.patient_birth_date as introducer_patient_birth_date,
        t2.patient_phone     as introducer_patient_phone

    from patients as t1
    left join patients as t2
        on t2.patient_id = t1.introducer_patient_id

),

aggregate_prepayments as (
    select

        patients.patient_id,
        coalesce(sum(prepayments.amount) filter (where prepayments.payment_type = 'DEPOSIT'), 0) as prepayment_deposit_total,
        coalesce(sum(prepayments.amount) filter (where prepayments.payment_type = 'PAYMENT'), 0) as prepayment_payment_total,
        coalesce(sum(prepayments.amount) filter (where prepayments.payment_type = 'WITHDRAW'), 0) as prepayment_withdraw_total

    from patients
    left join prepayments
        on patients.patient_id = prepayments.patient_id
    group by patients.patient_id

),

transform_prepayments as (
    select

        patient_id,
        prepayment_deposit_total,
        prepayment_payment_total,
        prepayment_withdraw_total,
        prepayment_deposit_total - prepayment_payment_total - prepayment_withdraw_total as prepayment_balance

    from aggregate_prepayments
),

aggregate_payments as (
    select

        patient_id,
        sum(total_paid_excluding_discount_and_prepayment) as payment_total,
        sum(discount) as discount_total

    from payments
    group by patient_id

),

encounter_gaps as (

    select
        patient_id,
        medical_treatment_at_utc,
        extract(epoch from
            (medical_treatment_at_utc - lag(medical_treatment_at_utc) over (partition by patient_id order by medical_treatment_at_utc))
        ) / 86400.0 as days_between_visits
    from encounters

),

aggregate_encounters as (
    select

        patient_id as _join_key_aggregate_encounters,


        min(medical_treatment_at_utc) as first_visit_at_utc,
        min(medical_treatment_at_utc) at time zone 'Asia/Seoul' as first_visit_at_kst,
        max(medical_treatment_at_utc) as last_visit_at_utc,
        max(medical_treatment_at_utc) at time zone 'Asia/Seoul' as last_visit_at_kst,

        count(*) as total_visits,
        avg(days_between_visits) as avg_days_between_visits,
        extract(epoch from (current_timestamp - max(medical_treatment_at_utc))) / 86400.0 as days_since_last_visit,
        extract(epoch from (max(medical_treatment_at_utc) - min(medical_treatment_at_utc))) / 86400.0 as total_days_between_visits,

        count(*) filter (where medical_treatment_at_utc >= current_timestamp - interval '1 month') as visits_last_month,
        count(*) filter (where medical_treatment_at_utc >= current_timestamp - interval '3 month') as visits_last_3_months,
        count(*) filter (where medical_treatment_at_utc >= current_timestamp - interval '6 month') as visits_last_6_months,
        count(*) filter (where medical_treatment_at_utc >= current_timestamp - interval '1 year') as visits_last_year,

        count(*) filter (where medical_treatment_at_utc >= current_timestamp - interval '1 month')::float / 1 as visits_last_month_ratio,
        count(*) filter (where medical_treatment_at_utc >= current_timestamp - interval '3 month')::float / 3 as visits_last_3_months_ratio,
        count(*) filter (where medical_treatment_at_utc >= current_timestamp - interval '6 month')::float / 6 as visits_last_6_months_ratio,
        count(*) filter (where medical_treatment_at_utc >= current_timestamp - interval '1 year')::float / 12 as visits_last_year_ratio,

        count(*) filter (where extract(dow from medical_treatment_at_utc at time zone 'Asia/Seoul') = 0) as visits_sunday,
        count(*) filter (where extract(dow from medical_treatment_at_utc at time zone 'Asia/Seoul') = 1) as visits_monday,
        count(*) filter (where extract(dow from medical_treatment_at_utc at time zone 'Asia/Seoul') = 2) as visits_tuesday,
        count(*) filter (where extract(dow from medical_treatment_at_utc at time zone 'Asia/Seoul') = 3) as visits_wednesday,
        count(*) filter (where extract(dow from medical_treatment_at_utc at time zone 'Asia/Seoul') = 4) as visits_thursday,
        count(*) filter (where extract(dow from medical_treatment_at_utc at time zone 'Asia/Seoul') = 5) as visits_friday,
        count(*) filter (where extract(dow from medical_treatment_at_utc at time zone 'Asia/Seoul') = 6) as visits_saturday,

        count(*) filter (where (medical_treatment_at_utc at time zone 'Asia/Seoul')::time between '09:00' and '12:00') as visits_morning,
        count(*) filter (where (medical_treatment_at_utc at time zone 'Asia/Seoul')::time between '12:00' and '18:00') as visits_afternoon,
        count(*) filter (where (medical_treatment_at_utc at time zone 'Asia/Seoul')::time between '18:00' and '22:00') as visits_evening

    from encounter_gaps
    group by patient_id

),

final as (
    select

        patients.hospital_id,
        patients.patient_id,
        patients.patient_name,
        patients.patient_birth_date,
        patients.patient_phone as patient_tel_no,
        patients.patient_address,
        patients.patient_address_detail,
        patients.patient_zip_code,
        patients.patient_gender,
        patients.patient_type,
        patients.introducer_patient_id,
        patients.introducer_patient_name,
        patients.introducer_patient_birth_date,
        patients.introducer_patient_phone as introducer_patient_tel_no,

        aggregate_encounters.first_visit_at_utc,
        aggregate_encounters.first_visit_at_kst,
        aggregate_encounters.last_visit_at_utc,
        aggregate_encounters.last_visit_at_kst,
        aggregate_encounters.total_visits,
        aggregate_encounters.avg_days_between_visits,
        aggregate_encounters.days_since_last_visit,
        aggregate_encounters.total_days_between_visits,
        aggregate_encounters.visits_last_month,
        aggregate_encounters.visits_last_3_months,
        aggregate_encounters.visits_last_6_months,
        aggregate_encounters.visits_last_year,
        aggregate_encounters.visits_last_month_ratio,
        aggregate_encounters.visits_last_3_months_ratio,
        aggregate_encounters.visits_last_6_months_ratio,
        aggregate_encounters.visits_last_year_ratio,
        aggregate_encounters.visits_sunday,
        aggregate_encounters.visits_monday,
        aggregate_encounters.visits_tuesday,
        aggregate_encounters.visits_wednesday,
        aggregate_encounters.visits_thursday,
        aggregate_encounters.visits_friday,
        aggregate_encounters.visits_saturday,
        aggregate_encounters.visits_morning,
        aggregate_encounters.visits_afternoon,
        aggregate_encounters.visits_evening,

        aggregate_payments.payment_total,
        aggregate_payments.discount_total,

        transform_prepayments.prepayment_deposit_total,
        transform_prepayments.prepayment_payment_total,
        transform_prepayments.prepayment_withdraw_total,
        transform_prepayments.prepayment_balance,

        {{ dbt_utils.star(from=ref('int_palette__patient_tags_pivot'), except=['patient_id']) }}

    from add_introducer as patients
    left join patient_tags_pivot
        on patients.patient_id = patient_tags_pivot.patient_id
    left join transform_prepayments
        on patients.patient_id = transform_prepayments.patient_id
    left join aggregate_payments
        on patients.patient_id = aggregate_payments.patient_id
    left join aggregate_encounters
        on patients.patient_id = aggregate_encounters._join_key_aggregate_encounters
)

select * from final
order by patient_id
