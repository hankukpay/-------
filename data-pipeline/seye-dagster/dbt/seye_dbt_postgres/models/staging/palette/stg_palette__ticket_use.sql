with

base_ticket_use as (
    select * from {{ ref('base_palette__ticket_use') }}
),

final as (
    select
        ticket_use_id,
        hospital_id,
        ticket_purchase_id,
        encounter_id,
        created_at_utc,
        medical_treatment_at_utc
    from base_ticket_use
)

select * from final
