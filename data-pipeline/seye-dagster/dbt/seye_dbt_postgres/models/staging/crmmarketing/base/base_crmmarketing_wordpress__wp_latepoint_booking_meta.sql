
with source as (

    select * from {{ ref('source_crmmarketing_wordpress__wp_latepoint_booking_meta') }}

),

renamed as (

    select
        "id",
        "object_id" as booking_id,
        "meta_key",
        "meta_value",
        "created_at",
        "updated_at"

    from source

),

pivoted as (

    select

        booking_id,

        {{ dbt_utils.pivot(
            'meta_key',
            dbt_utils.get_column_values(ref('source_crmmarketing_wordpress__wp_latepoint_booking_meta'), 'meta_key'),
            agg='max',
            then_value='meta_value',
            else_value='null',
            prefix='meta_',
        ) }}

    from renamed
    group by booking_id

),

final as (

    select

        booking_id,
        "meta_cf_wZxW0cje" as submission_memo,
        "meta_cf_gTwVQil7" as agent_memo

    from pivoted

)

select * from final

