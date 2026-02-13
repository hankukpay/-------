with

base_hospital_info as (
    select * from {{ ref('base_palette__hospital_info') }}
),

last_info as (
    select distinct on ("hospital_id")

        *

    from base_hospital_info
    order by
        "hospital_id", "applied_date" desc
)

select * from last_info