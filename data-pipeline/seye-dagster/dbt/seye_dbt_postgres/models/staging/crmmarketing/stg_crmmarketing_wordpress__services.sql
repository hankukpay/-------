with

base_services as (
    select * from {{ ref('base_crmmarketing_wordpress__wp_latepoint_services') }}
),

final as (
    select

        service_id,
        service_name

    from base_services
)

select * from final