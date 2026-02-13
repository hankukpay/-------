with

base_tags as (
    select * from {{ ref('base_palette__tag_seye') }}
),

 final as (

     select

         tag_id,
         hospital_id,
         type,
         name,
         full_name,
         created_at_utc,
         deleted_at_utc,
         category

     from base_tags
     where type = 'CONSULTATION'
 )

select * from final
