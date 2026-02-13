with

orders as (
    select * from {{ ref('stg_palette__orders') }}
),

encounters as (
    select * from {{ ref('stg_palette__encounters') }}
),

patients as (
    select * from {{ ref("stg_palette__patients_seye") }}
),

ticket_use as (
    select * from {{ ref('stg_palette__ticket_use') }}
),

with_patients as (
    select

        orders.*,
        patients.patient_id,
        patients.patient_name,
        ticket_use.ticket_purchase_id

    from orders
    left join encounters
        on orders.encounter_id = encounters.encounter_id
    left join patients
        on encounters.patient_id = patients.patient_id
    left join ticket_use
        on orders.ticket_use_id = ticket_use.ticket_use_id
)

select * from with_patients
