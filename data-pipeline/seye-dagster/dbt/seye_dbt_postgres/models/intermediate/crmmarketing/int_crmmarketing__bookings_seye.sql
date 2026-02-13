with

    bookings as (
        select *
        from {{ ref('int_crmmarketing__bookings') }}
    ),

    seye_tm_db_worksheet as (
        select *
        from {{ ref('stg_seye_tm__db_worksheet') }}
    ),

    filtered as (
        select

            *

        from bookings
        where
            agent_id = '16' -- filter seye
    ),

    final as (
        select
            t1.*,
            t2.status as seye_tm_status,
            case
                when t2.status not in ('지방보류', '타겟오류', '결번', '중복(7일)') then true
                when t2.status is null then true
                else false
            end as seye_tm_is_valid_submission
        from filtered t1
        left join seye_tm_db_worksheet t2 on t1.booking_id:: varchar = t2.booking_id
    )

select
    *
from final

