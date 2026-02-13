with

orders as (
    select * from {{ ref('int_palette__orders') }}
),

final as (
    select

        order_id,
        hospital_id,
        encounter_id,
        patient_id,
        is_in_hospital,
        patient_name,
        doctor_name,
        order_code,
        order_name,
        is_covered,
        order_qty,
        price,
        total_price,
        discount_price,
        total_discount_price,
        case when ticket_use_id is not null
            then true
            else false
        end as is_ticket_used,
        ticket_use_id,
        ticket_purchase_id,
        medical_treatment_at_utc,
        medical_treatment_at_utc at time zone 'Asia/Seoul' as medical_treatment_at_kst,
        created_at_utc,
        created_at_utc at time zone 'Asia/Seoul' as created_at_kst,
        updated_at_utc,
        updated_at_utc at time zone 'Asia/Seoul' as updated_at_kst,
        weight as _order_by_weight

    from orders
)

select * from final
order by encounter_id, _order_by_weight
