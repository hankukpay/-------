with base_tm_db_worksheet as (

    select * from {{  ref('base_seye_tm__db_worksheet') }}

)

select * from base_tm_db_worksheet
