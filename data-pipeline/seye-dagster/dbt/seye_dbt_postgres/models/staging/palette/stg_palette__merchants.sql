with source as (
    select * from {{ source('fdw_palette_prod__public', 'planner_partner') }}
),

final as (
    select
        "id" as merchant_id,
        "hospitalId" as hospital_id,
        "scheduleId" as schedule_id,
        "merchantName" as merchant_name,
        "description" as description,
        "googleName" as google_name,
        "telNo" as tel_no,
        "homepage" as homepage,
        "googleLink" as google_link,
        "addressKo" as address_ko,
        "addressEn" as address_en,
        "latitude" as latitude,
        "longitude" as longitude,
        "email" as email,
        "requestedContent" as requested_content,
        "confirmedContent" as confirmed_content,
        "kakaoLink" as kakao_link,
        "lineLink" as line_link,
        "whatsAppLink" as whats_app_link,
        "wechatLink" as wechat_link
    from source
    where "type" = 'GOOGLE'
      and "deletedAt" is null
 )

select * from final
