with

bookings as (
    select * from {{ ref("int_crmmarketing__bookings_seye") }}
),

plans as (
    select * from {{ ref('int_palette__plans') }}
),

confirmed_bookings as (

    select

        bookings.booking_id,
        min(bookings.customer_phone) as customer_phone,
        min(bookings.created_at_utc) as booking_created_at_utc,
        array_agg(distinct plans.plan_id) as plan_ids,
        array_agg(distinct plans.status) as plan_statuses,
        array_agg(distinct plans.memo_meta_value) as tms_assigned,
        array_agg(distinct plans.created_at_utc) as plan_created_at_utcs,
        array_agg(distinct plans.start_at_utc) as plan_start_at_utcs

    from bookings
    inner join plans
        on bookings.customer_phone = plans.patient_phone
        and plans.status = 'CONFIRMED'
    group by bookings.booking_id

),

final as (

    select

            booking_id,
            customer_phone,
            booking_created_at_utc,
            plan_ids,
            plan_statuses,
            tms_assigned,
            plan_created_at_utcs,
            plan_start_at_utcs

    from confirmed_bookings
)

select * from final
