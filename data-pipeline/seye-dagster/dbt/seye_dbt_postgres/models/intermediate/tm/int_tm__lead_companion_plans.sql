with

plans as (
    select * from {{ ref('int_palette__plans') }}
),

filter_matching_key as (

    select

        *

    from plans
    where trim(plans.lead_matching_key) ~ '^[A-Za-z]{2}\d{5}$'

),

final as (

    select

        plan_id,
        lead_matching_key

    from filter_matching_key

)

select * from final
