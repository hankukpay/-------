

with source as (

    select * from {{ source('fdw_crmmarketing_prod__bitnami_wordpress', 'wp_e_submissions') }}

),

renamed as (

    select

        "id" as "submission_id",
        "type",
        "hash_id" as "submission_hash",
        "main_meta_id",
        "post_id",
        "referer",
        "referer_title" as "title",
        "element_id",
        "form_name",
        "campaign_id",
        "user_id",
        "user_ip",
        "user_agent",
        "actions_count",
        "actions_succeeded_count",
        "status",
        "is_read",
        "meta",
        "created_at_gmt" as "created_at_utc",
        "updated_at_gmt",
        "created_at",
        "updated_at"

    from source

),

final as (

    select

        submission_id,
        submission_hash,
        referer,
        title,
        user_ip,
        user_agent,
        created_at_utc at time zone 'UTC' as created_at_utc,

        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='utm_source') }} as referer_utm_source,
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='utm_campaign') }} as referer_utm_campaign,
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='utm_content') }} as referer_utm_content,
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='캠페인_광고') }} as referer_campaign_ad,
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='광고명') }} as referer_ad_name,  -- TODO url decode
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='utm_medium') }} as referer_utm_medium,
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='utm_id') }} as referer_utm_id,
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='utm_term') }} as referer_utm_term,
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='fbclid') }} as referer_fbclid,
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='campaign_id') }} as referer_campaign_id,
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='adset_id') }} as referer_adset_id,
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='ad_id') }} as referer_ad_id,
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='placement') }} as referer_placement,
        {{ dbt_utils.get_url_parameter(field='referer', url_parameter='site_source_name') }} as referer_site_source_name

    from renamed

)

select * from final

