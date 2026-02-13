with

bookings as (
    select * from {{ ref("int_crmmarketing__bookings_seye") }}
),

plans as (
    select * from {{ ref('int_palette__plans') }}
),

assigned_tms as (

    select

        bookings.customer_phone,
        row_number() over (partition by bookings.customer_phone order by plans.created_at_utc) as row_num,
        plans.memo_meta_value as tm_assigned,
        plans.created_at_utc as assigned_at_utc,
        plans.start_at_utc as planned_at_utc

    from bookings
    inner join plans
        on bookings.customer_phone = plans.patient_phone
        and plans.status = 'CONFIRMED'
        and plans.memo_meta_key = 'TM'

),

earliest_assigned_tm_by_phone as (

    select

        customer_phone,
        tm_assigned,
        assigned_at_utc,
        planned_at_utc

    from assigned_tms

    where row_num = 1
)

select * from earliest_assigned_tm_by_phone
