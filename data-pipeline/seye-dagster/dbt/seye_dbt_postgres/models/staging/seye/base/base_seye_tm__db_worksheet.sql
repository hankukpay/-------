

with source as (

    select * from {{ source('fdw_seye_public_db__seye_tm', 'db_worksheet') }}

),

renamed as (

    select
        id as booking_id,
        call_memo,
        status

    from source

)

select * from renamed

