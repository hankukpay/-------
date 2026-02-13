
with source as (

    select * from {{ source('fdw_crmmarketing_prod__bitnami_wordpress', 'wp_latepoint_booking_meta') }}

)

select * from source

