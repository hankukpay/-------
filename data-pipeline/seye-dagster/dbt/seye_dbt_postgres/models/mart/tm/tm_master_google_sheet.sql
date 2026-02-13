{{ config( indexes = [ {'columns': ['booking_id']} ] )}}
with

bookings as (
    select * from {{ ref("int_crmmarketing__bookings_seye") }}
),

assigned_tm as (
    select * from {{ ref('int_tm__earliest_assigned_tm_by_phone') }}
),

confirmed_bookings as (
    select * from {{ ref('int_tm__palette_confirmed_bookings_by_phone') }}
),

existing_patients as (
    select * from {{ ref('int_tm__palette_existing_patients_by_phone') }}
),

has_plan as(

    select

        bookings.booking_id,
        case when confirmed_bookings.booking_id is not null
            then true
            else false
        end as has_plan

    from bookings
    left join confirmed_bookings
        on bookings.booking_id = confirmed_bookings.booking_id
),

messages as (
    select

        booking_id,

        concat(
            case when input_date is not null and input_time is not null
                then concat('* 일정: ', input_date, ' ', input_time, E'\n')
                else '' end,
            case when input_sex is not null
                then concat('* 성별: ', input_sex, E'\n')
                else '' end,
            case when input_year is not null and input_month is not null and input_day is not null
                then concat('* 생일: ', input_year, '년 ', input_month, '월 ', input_day, '일', E'\n')
                else '' end,
            case when input_memo is not null and input_memo != ''
                then concat('요청 사항: ', input_memo)
                else '' end
        ) as customer_message,

        case when input_year is not null and input_month is not null and input_day is not null
            then concat(input_year, '년 ', input_month, ' ', input_day)
            else null
        end as birthdate_message,

        input_sex as sex_message,

        case when input_date is not null and input_time is not null
            then concat(input_date, ' ', input_time)
            else null
        end as schedule_message,

        concat(
            case when input_preferred_contact_time is not null
                then concat('* 연락 희망: ', input_preferred_contact_time, E'\n')
                else null end,
            case when input_memo is not null and input_memo != ''
                then concat('* 요청 사항: ', input_memo)
                else null end
        ) as tm_message

    from bookings

),

is_existing_patient as (

    select

        booking_id,
        case when existing_patients.patient_phone is not null
            then true
            else false
        end as is_existing_patient

    from bookings
    left join existing_patients
        on bookings.customer_phone = existing_patients.patient_phone

),

joined as (

    select

        bookings.booking_id,
        bookings.service_name,
        bookings.source_type,
        bookings.created_at_utc AT TIME ZONE 'Asia/Seoul' as created_at_kst,

        case when is_existing_patient.is_existing_patient
            then '구환'
            else '신환'
        end as patient_type,

        bookings.customer_name,
        bookings.customer_phone,
        concat('[', bookings.lead_matching_key, ']') as tm_key,
        bookings.agent_memo,

{#        case when bookings.is_duplicated_by_agent_7days or has_plan.has_plan#}
{#        XXX 세예 요청으로 21일 중복으로 임시 변경 #}
        case when bookings.is_duplicated_by_agent_21days or has_plan.has_plan
            then '중복(7일)'
            else bookings.booking_status
        end as booking_status,

        messages.customer_message,  -- TODO not used
        messages.birthdate_message,
        messages.sex_message,
        messages.schedule_message,
        messages.tm_message,

        assigned_tm.tm_assigned as assigned_tm,

        bookings.input_preferred_contact_time as preferred_contact_time

    from bookings
    left join has_plan
        using (booking_id)
    left join messages
        using (booking_id)
    left join assigned_tm
        on bookings.customer_phone = assigned_tm.customer_phone
    left join is_existing_patient
        using (booking_id)

),

final as (

    select

        booking_id,
        service_name,
        source_type,
        created_at_kst,
        patient_type,
        customer_name,
        customer_phone,
        birthdate_message,
        sex_message,
        schedule_message,
        tm_message,
        tm_key,
        agent_memo,
        booking_status,
        assigned_tm,
        preferred_contact_time

    from joined

)

select *
from final
order by booking_id
