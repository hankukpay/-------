with

base_ticket as (
    select * from {{ ref('base_palette__ticket') }}
),

base_ticket_purchase as (
    select * from {{ ref('base_palette__ticket_purchase') }}
),

code as (
    select

        t1.*,
        t2.code as ticket_code

    from base_ticket_purchase t1
    left join base_ticket t2
        on t1.ticket_id = t2.ticket_id
),

final as (
    select

        ticket_purchase_id,
        hospital_id,
        patient_id,
        encounter_id,
        ticket_id,
        ticket_code,
        ticket_name,
        ticket_count,
        price,
        discount_price,
        created_at_utc,
        medical_treatment_at_utc

    from code
)

select * from final
