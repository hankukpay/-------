with

base_service as (
    select * from {{ ref('base_palette__google_service') }}
),

base_category as (
    select * from {{ ref('base_palette__google_category') }}
),

joined as (
     select
        s.merchant_id as merchant_id,
        s.service_id as service_id,
        s.hospital_id as hospital_id,
        s.service_name as service_name,
        c.category_name as service_category,
        s.description as service_description,
        s.rank as rank
     from base_service s
     left join base_category c on s.category_id = c.category_id
 )

select * from joined
