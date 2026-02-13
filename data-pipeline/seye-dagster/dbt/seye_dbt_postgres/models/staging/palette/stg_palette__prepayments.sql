with

base_prepayments as (
    select * from {{ ref('base_palette__prepayment') }}
),

final as (
    select

        prepayment_id,
        hospital_id,
        patient_id,
        encounter_id,
        payment_item_id,
        amount,
        deposit_type,
        payment_type,
        created_at_utc,
        tax_type

    from base_prepayments
)

select * from final
