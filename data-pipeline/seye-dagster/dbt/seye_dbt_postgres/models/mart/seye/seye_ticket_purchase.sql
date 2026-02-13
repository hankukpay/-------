with

ticket_purchase as (
    select * from {{ ref('int_palette__ticket_purchase') }}
),

final as (
    select

        ticket_purchase_id,
        hospital_id,
        patient_id,
        encounter_id,
        patient_name,
        ticket_id,
        ticket_name,
        ticket_count,
        ticket_use_count,
        price,
        discount_price,
        created_at_utc,
        created_at_utc at time zone 'Asia/Seoul' as created_at_kst,
        medical_treatment_at_utc,
        medical_treatment_at_utc at time zone 'Asia/Seoul' as medical_treatment_at_kst

    from ticket_purchase
)

select * from final
