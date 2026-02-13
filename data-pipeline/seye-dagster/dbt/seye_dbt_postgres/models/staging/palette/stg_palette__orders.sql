with

base_orders as (
    select * from {{ ref('base_palette__order_v2') }}
),

final as (
    select

        order_id,
        hospital_id,
        encounter_id,
        order_code,
        order_name,
        is_covered,
        order_qty,
        price,
        total_price,
        medical_treatment_at_utc,
        doctor_name,
        created_at_utc,
        updated_at_utc,
        deleted_at_utc,
        is_in_hospital,
        weight,
        ticket_use_id,
        discount_price,
        total_discount_price

    from base_orders
)

select * from final
