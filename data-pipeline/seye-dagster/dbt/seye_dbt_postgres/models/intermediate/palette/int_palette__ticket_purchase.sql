with

ticket_purchase as (
    select * from {{ ref('stg_palette__ticket_purchase') }}
),

patients as (
    select * from {{ ref("stg_palette__patients_seye") }}
),

ticket_use as (
    select * from {{ ref('stg_palette__ticket_use') }}
),

with_patients as (
    select

        ticket_purchase.*,
        patients.patient_name

    from ticket_purchase
        left join patients
            on ticket_purchase.patient_id = patients.patient_id
),

usage_count as (
    select

        ticket_purchase_id,
        count(*) as ticket_use_count

    from ticket_use
    group by ticket_purchase_id

),

final as (
    select

        with_patients.*,
        coalesce(usage_count.ticket_use_count, 0) as ticket_use_count

    from with_patients
        left join usage_count
            on with_patients.ticket_purchase_id = usage_count.ticket_purchase_id
)

select * from final
