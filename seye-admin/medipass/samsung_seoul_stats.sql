with

params as (
    select  1 as hospital_code
),

date_spine as (
    select generate_series(
        :start_date,
        :end_date,
        '1 day'
    ) as dt
),

record_groupby as (
    select ds.dt, count(1)
    from fdw_medipass_real__public.encounter_record as er
             left join date_spine as ds
                       on ds.dt = date_trunc('day', er.created_at at time zone 'UTC' at time zone
                                                    'Asia/Seoul')
    where er.hospital_code = (
        select hospital_code
        from params
    )
    group by ds.dt
),

connect_groupby as (
    select ds.dt, count(1)
    from fdw_medipass_real__public.patient as p
             left join date_spine as ds
                       on ds.dt = date_trunc('day', p.created_at at time zone 'UTC' at time zone
                                                    'Asia/Seoul')
    where p.hospital_code = (
        select hospital_code
        from params
    )
    group by ds.dt
),

claim_groupby as (
    select ds.dt, count(1)
    from fdw_medipass_real__public.claim_record as cdr
             left join date_spine as ds
                       on ds.dt = date_trunc('day', cdr.created_at at time zone 'UTC' at time zone
                                                    'Asia/Seoul')
    where cdr.hospital_code = (
        select hospital_code
        from params
    )
      and claim_status = 'CLAIM_COMPLETE'
    group by ds.dt
),

detail_groupby as (
    select ds.dt, count(1)
    from fdw_medipass_real__public.encounter_detail as ed
             left join date_spine as ds
                       on ds.dt = date_trunc('day', ed.created_at at time zone 'UTC' at time zone
                                                    'Asia/Seoul')
    where ed.hospital_code = (
        select hospital_code
        from params
    )
    group by ds.dt
),

result as (
    select to_char(ds.dt, 'YYYY-MM-dd') as "날짜"
         , coalesce(rg.count, 0)        as "영수증개수"
         , coalesce(dg.count, 0)        as "영수증상세"
         , coalesce(clg.count, 0)       as "보험청구"
         , coalesce(cg.count, 0)        as "병원연동"
    from date_spine as ds
             left join record_groupby rg on rg.dt = ds.dt
             left join connect_groupby cg on cg.dt = ds.dt
             left join claim_groupby clg on clg.dt = ds.dt
             left join detail_groupby dg on dg.dt = ds.dt
)

select *
from result;
