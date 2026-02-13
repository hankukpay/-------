with

base_bookings as (
    select * from {{ ref('base_crmmarketing_wordpress__wp_latepoint_bookings') }}
),

base_booking_meta as (
    select * from {{ ref('base_crmmarketing_wordpress__wp_latepoint_booking_meta') }}
),

base_customers as (
    select * from {{ ref('base_crmmarketing_wordpress__wp_latepoint_customers') }}
),

base_services as (
    select * from {{ ref('base_crmmarketing_wordpress__wp_latepoint_services') }}
),

base_agents as (
    select * from {{ ref('base_crmmarketing_wordpress__wp_latepoint_agents') }}
),

joined as (

        select

            *

        from base_bookings
        left join base_booking_meta
            using (booking_id)
        left join base_customers
            using (customer_id)
        left join base_services
            using (service_id)
        left join base_agents
            using (agent_id)

),

duplication_by_agent_7days as (

    select

        booking_id

    from joined t1

    where exists (
        select
            1
        from joined t2
        where t1.agent_id = t2.agent_id
            and t1.customer_phone = t2.customer_phone
            and t2.created_at_utc between t1.created_at_utc - interval '7 days' and t1.created_at_utc
            and t1.booking_id != t2.booking_id)

),

duplication_by_agent_21days as (

    select

        booking_id

    from joined t1

    where exists (
        select
            1
        from joined t2
        where t1.agent_id = t2.agent_id
          and t1.customer_phone = t2.customer_phone
          and t2.created_at_utc between t1.created_at_utc - interval '21 days' and t1.created_at_utc
            and t1.booking_id != t2.booking_id)

),

duplication_by_service as (

    select

        booking_id

    from joined t1

    where exists (
        select
            1
        from joined t2
        where t1.service_id = t2.service_id
            and t1.customer_phone = t2.customer_phone
            and t2.created_at_utc between t1.created_at_utc - interval '7 days' and t1.created_at_utc
            and t1.booking_id != t2.booking_id)

),

global_duplication as (

    select

        booking_id

    from joined t1

    where exists (
        select
            1
        from joined t2
        where t1.customer_phone = t2.customer_phone
            and t2.created_at_utc between t1.created_at_utc - interval '7 days' and t1.created_at_utc
            and t1.booking_id != t2.booking_id)

),

valid_phone_numbers as (

    select

        booking_id,
        case
            when customer_phone ~ '^(\+82|0)(1[016789])-?([2-9][0-9]{2,3})-?([0-9]{4})$' then true
            else false
        end as is_valid_phone_number

    from joined

),

duplication_and_phone_validation_added as (

    select

        joined.*,
        case
            when duplication_by_agent_7days.booking_id is not null then true
            else false
        end as is_duplicated_by_agent_7days,
        case
            when duplication_by_agent_21days.booking_id is not null then true
            else false
            end as is_duplicated_by_agent_21days,
        case
            when duplication_by_service.booking_id is not null then true
            else false
        end as is_duplicated_by_service_7days,
        case
            when global_duplication.booking_id is not null then true
            else false
        end as is_globally_duplicated_7days,

        is_valid_phone_number


    from joined
    left join duplication_by_agent_7days
        on joined.booking_id = duplication_by_agent_7days.booking_id
    left join duplication_by_agent_21days
              on joined.booking_id = duplication_by_agent_21days.booking_id
    left join duplication_by_service
        on joined.booking_id = duplication_by_service.booking_id
    left join global_duplication
        on joined.booking_id = global_duplication.booking_id
    left join valid_phone_numbers
        on joined.booking_id = valid_phone_numbers.booking_id

),

final as (

    select

        booking_id,
        customer_id,
        agent_id,
        service_id,
        submission_hash,
        booking_lead_price,
        booking_status,
        source_type,
        customer_name,
        customer_phone,
        submission_memo,
        agent_memo,
        agent_name,
        agent_email,
        service_name,
        service_lead_price,
        notification_phone_numbers,
        lead_matching_key,
        created_at_utc,
        is_duplicated_by_agent_7days,
        is_duplicated_by_agent_21days,
        is_duplicated_by_service_7days,
        is_globally_duplicated_7days,
        is_valid_phone_number

    from duplication_and_phone_validation_added

)

select * from final
