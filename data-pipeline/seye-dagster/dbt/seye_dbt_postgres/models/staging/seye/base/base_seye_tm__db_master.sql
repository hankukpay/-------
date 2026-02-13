with source as (

    select * from {{  source('fdw_seye_public_db__seye_tm', 'db_master') }}

),

renamed as (
    select
        id as booking_id,
        campaign_name,
        campaign_src,
        created_at at time zone 'Asia/Seoul' as created_at_tz,
        patient_type,
        name,
        phone,
        birthdate,
        gender,
        request_datetime,
        request_detail,
        patient_key,
        assignee,
        status,
        available_time
    from source
)

select * from renamed