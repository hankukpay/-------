with

base as (
    select
        timezone('Asia/Seoul', treatment_at) as "진료시간",
        * exclude (treatment_at)
    from {{ ref('vw_palette__work_items_customer_base') }}
    where hospital_id = '1246'
),

unpivoted_data as (
    -- 1. 직군 Map: SELECT 절에서 unnest를 콤마로 나열하면 자동으로 Zip 됩니다.
    select
        work_item_sk,
        '직군_' || unnest(map_keys(member_names_by_job_group)) as col_name,
        unnest(map_values(member_names_by_job_group)) as col_value
    from base

    union all

    -- 2. 접수태그 Map
    select
        work_item_sk,
        '접수태그_' || unnest(map_keys(encounter_tag_fulls_by_top_level)),
        unnest(map_values(encounter_tag_fulls_by_top_level))
    from base

    union all

    -- 3. 환자태그 Map
    select
        work_item_sk,
        '환자태그_' || unnest(map_keys(patient_tag_fulls_by_top_level)),
        unnest(map_values(patient_tag_fulls_by_top_level))
    from base
),

pivoted as (
    pivot unpivoted_data
    on col_name
    using first(col_value)
    group by work_item_sk
)

select
    b.* exclude (
        work_item_sk,
        member_names_by_job_group,
        encounter_tag_fulls_by_top_level,
        patient_tag_fulls_by_top_level,
        hospital_id
    ),
    p.* exclude (work_item_sk)
from base b
left join pivoted p using (work_item_sk)
order by "진료시간" desc
