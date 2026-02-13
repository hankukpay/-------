with

prepayments as (
    select * from {{ ref('stg_palette__prepayments') }}
),

patients as (
    select * from {{ ref("stg_palette__patients_seye") }}
),

final as (
    select

        prepayments.prepayment_id,
        prepayments.hospital_id,
        prepayments.patient_id,
        prepayments.encounter_id,
        prepayments.payment_item_id,
        patients.patient_name,
        prepayments.payment_type,
        prepayments.deposit_type,
        prepayments.amount,
        prepayments.tax_type,
        prepayments.created_at_utc,
        prepayments.created_at_utc at time zone 'Asia/Seoul' as created_at_kst

    from prepayments
    left join patients on prepayments.patient_id = patients.patient_id

)

select * from final
order by patient_id, prepayment_id


