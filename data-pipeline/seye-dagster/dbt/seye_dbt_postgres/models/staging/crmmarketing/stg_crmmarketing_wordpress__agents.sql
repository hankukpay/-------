with

base_agents as (
    select * from {{ ref('base_crmmarketing_wordpress__wp_latepoint_agents') }}
),

final as (
    select

        agent_id,
        agent_name

    from base_agents
)

select * from final