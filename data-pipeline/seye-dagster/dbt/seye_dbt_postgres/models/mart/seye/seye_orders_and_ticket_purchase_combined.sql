with

orders as (
    select * from {{ ref('int_palette__orders') }}
),

ticket_purchase as (
    select * from {{ ref('int_palette__ticket_purchase') }}
),

combined as (
    select
        'ORDER' as type,
        'O_' || order_id::text as orders_or_ticket_purchase_id,
        hospital_id,
        encounter_id,
        patient_id,
        is_in_hospital,
        patient_name,
        doctor_name,
        order_code as order_or_ticket_code,
        order_name as order_or_ticket_name,
        is_covered,
        order_qty as order_or_ticket_qty,
        price,
        total_price,
        discount_price,
        total_discount_price,
        case when ticket_use_id is not null
            then true
            else false
        end as is_ticket_used,
        ticket_use_id,
        'TK_' || ticket_purchase_id::text as ticket_purchase_id,
        null as ticket_count,
        null as ticket_use_count,
        medical_treatment_at_utc,
        medical_treatment_at_utc at time zone 'Asia/Seoul' as medical_treatment_at_kst,
        created_at_utc,
        created_at_utc at time zone 'Asia/Seoul' as created_at_kst,
        weight as _order_by_weight
    from orders

    union all

    select
        'TICKET_PURCHASE' as type,
        'TK_' || ticket_purchase_id::text as orders_or_ticket_purchase_id,
        hospital_id,
        encounter_id,
        patient_id,
        true as is_in_hospital,
        patient_name,
        null as doctor_name,
        ticket_code as order_or_ticket_code,
        ticket_name as order_or_ticket_name,
        false as is_covered,
        1 as order_or_ticket_qty,
        price,
        price as total_price,
        discount_price,
        discount_price as total_discount_price,
        false as is_ticket_used,
        null as ticket_use_id,
        null as ticket_purchase_id,
        ticket_count,
        ticket_use_count,
        medical_treatment_at_utc,
        medical_treatment_at_utc at time zone 'Asia/Seoul' as medical_treatment_at_kst,
        created_at_utc,
        created_at_utc at time zone 'Asia/Seoul' as created_at_kst,
        null as _order_by_weight
    from ticket_purchase
)

select * from combined
order by encounter_id, _order_by_weight nulls first
