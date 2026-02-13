with base_tm_db_master as (

    select * from {{  ref('base_seye_tm__db_master') }}

)

select * from base_tm_db_master