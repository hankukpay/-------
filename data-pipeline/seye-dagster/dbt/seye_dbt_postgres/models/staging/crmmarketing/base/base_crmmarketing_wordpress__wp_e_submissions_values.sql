{% set pivot_columns = (dbt_utils.get_column_values(ref('source_crmmarketing_wordpress__wp_e_submission_values'), 'key') + ['preferred_contact_time']) | unique %}

with source as (

    select * from {{ ref('source_crmmarketing_wordpress__wp_e_submission_values') }}

),

renamed as (

    select
        "id",
        "submission_id",
        "key",
        "value"

    from source

),

pivoted as (

    select

        submission_id,

        {{ dbt_utils.pivot(
            'key',
            pivot_columns,
            agg='max',
            then_value='value',
            else_value='null',
            prefix='input_'
        ) }}

    from renamed
    group by submission_id

),

final as (

    select

        submission_id,

        input_name,
        input_campaign,
        input_agent,
        input_tel,
        input_agreement,
        input_source,
        input_memo,
        "input_Lead_id" as lead_id,
        input_ad_name,
        nullif(input_ad_id, '') as input_ad_id,
        input_placement,
        input_phonenumber,
        input_platform,
        input_birth,
        input_site_source_name,
        input_utm_campaign,
        input_utm_content,
        input_utm_medium,
        input_utm_source,
        input_utm_term,
        input_date,
        input_time,
        input_sex,
        input_year,
        input_month,
        input_day,
        input_message,
        input_email,
        input_preferred_contact_time

    from pivoted

)

select * from final

