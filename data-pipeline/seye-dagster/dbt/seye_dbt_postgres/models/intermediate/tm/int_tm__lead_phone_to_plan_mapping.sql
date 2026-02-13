with

bookings as (
    select * from {{ ref("int_crmmarketing__bookings_seye") }}
),

plans as (
    select * from {{ ref('int_palette__plans') }}
),

mapping_rank as (

    select

        booking_id,
        plan_id,
        row_number() over (
            partition by booking_id
            order by
                case
                    when bookings.created_at_utc <= plans.start_at_utc then 1
                    else 2
                end,
                case plans.status
                    when 'COMPLETED' then 1
                    when 'ENCOUNTER_CREATED' then 2
                    when 'CONFIRMED' then 3
                    when 'REQUESTED' then 4
                    when 'CANCELED' then 5
                    when 'NO_SHOW' then 6
                    else 7
                end,
                plans.start_at_utc asc
        ) as rn

    from bookings
    inner join plans
    on bookings.customer_phone = plans.patient_phone

),

final as (

    select

        booking_id,
        plan_id

    from mapping_rank
    where rn = 1

)

select * from final
