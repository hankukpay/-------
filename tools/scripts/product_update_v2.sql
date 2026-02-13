BEGIN;

/* Check */
select distinct kr
from product_csv.seye_product
union
select distinct en
from product_csv.seye_product
union
select distinct ja
from product_csv.seye_product
union
select distinct zh
from product_csv.seye_product;

select "확정 코드", count(*)
from product_csv.seye_product
group by "확정 코드"
order by 2 desc
limit 10;

/* Main Category */
DROP TABLE IF EXISTS main_categories;
CREATE TEMP TABLE main_categories AS
WITH ranked_categories AS (SELECT "[KR] 1차 분류" as category_ko,
                                  "[EN] 1차 분류" as category_en,
                                  "[JA] 1차 분류" as category_ja,
                                  "[ZH] 1차 분류" as category_zh,
                                  rownumber,
                                  ROW_NUMBER() OVER (PARTITION BY "[KR] 1차 분류" ORDER BY rownumber)
                                               as row_rank
                           FROM product_csv.seye_product)
SELECT category_ko,
       category_en,
       category_ja,
       category_zh,
       ROW_NUMBER() OVER (ORDER BY rownumber) as rn
FROM ranked_categories
WHERE row_rank = 1
ORDER BY rn;

SELECT *
FROM main_categories;

/* Sub Category */
DROP TABLE IF EXISTS sub_categories;
CREATE TEMP TABLE sub_categories AS
WITH ranked_categories AS (SELECT "[KR] 2차 분류"   as category_ko,
                                  "[EN] 2차 분류"   as category_en,
                                  "[JA] 2차 분류"   as category_ja,
                                  "[ZH] 2차 분류"   as category_zh,
                                  "[KR] 카테고리 설명" as description_ko,
                                  "[EN] 카테고리 설명" as description_en,
                                  "[JA] 카테고리 설명" as description_ja,
                                  "[ZH] 카테고리 설명" as description_zh,
                                  "[KR] 1차 분류"   as main_category,
                                  "이벤트 순서"       as event_order,
                                  rownumber,
                                  ROW_NUMBER() OVER (PARTITION BY "[KR] 2차 분류" ORDER BY rownumber)
                                                 as row_rank
                           FROM product_csv.seye_product)
SELECT category_ko,
       category_en,
       category_ja,
       category_zh,
       description_ko,
       description_en,
       description_ja,
       description_zh,
       main_category,
       event_order,
       ROW_NUMBER() OVER (ORDER BY rownumber) as rn
FROM ranked_categories
WHERE row_rank = 1
ORDER BY rn;

SELECT *
FROM sub_categories;

/* Product */
drop table if exists tmp_products;
create temp table tmp_products as
select min(rownumber)                                                as rn,
       min("[KR] 1차 분류")                                             as main_category,
       array_agg(distinct "[KR] 2차 분류")                              as sub_categories,
       "확정 코드"                                                       as code,
       min("가격")                                                     as price,
       min("[KR] 노출 상품명")                                            as ko_name,
       min("[EN] 노출 상품명")                                            as en_name,
       min("[JA] 노출 상품명")                                            as ja_name,
       min("[ZH] 노출 상품명")                                            as zh_name,
       min("[KR] 시술 부가 설명")                                          as ko_desc,
       min("[EN] 시술 부가 설명")                                          as en_desc,
       min("[JA] 시술 부가 설명")                                          as ja_desc,
       min("[ZH] 시술 부가 설명")                                          as zh_desc,
       min("kr")                                                     as kr_display_on_homepage,
       min("en")                                                     as en_display_on_homepage,
       min("ja")                                                     as ja_display_on_homepage,
       min("zh")                                                     as zh_display_on_homepage,
       min("시작일"::timestamp)
           AT TIME ZONE 'Asia/Seoul'                                 as start_at,
       min("종료일"::timestamp)
           AT TIME ZONE 'Asia/Seoul'
                            + interval '1' day - interval '1' second as end_at,
       min("정상가")                                                 as normal_price
from product_csv.seye_product
group by code
order by rn;

select *
from tmp_products;


/* Update Main Category */
truncate public.main_category cascade;
insert into public.main_category (id, seq)
select rn, rn
from main_categories;

truncate public.main_category_translate;
insert into public.main_category_translate (main_category_id, language_type, name)
    (select mc.rn,
            cast('ko' as public.language_type_enum),
            mc.category_ko
     from main_categories mc
     union all
     select mc.rn,
            cast('en' as public.language_type_enum),
            mc.category_en
     from main_categories mc
     where mc.category_en is not null
     union all
     select mc.rn,
            cast('ja' as public.language_type_enum),
            mc.category_ja
     from main_categories mc
     where mc.category_ja is not null
     union all
     select mc.rn,
            cast('zh' as public.language_type_enum),
            mc.category_zh
     from main_categories mc
     where mc.category_zh is not null);

/* Update Sub Category */
truncate public.sub_category cascade;
insert into public.sub_category (id, seq)
select rn, coalesce(event_order, 99999)
from sub_categories;

truncate public.sub_category_translate;
insert into public.sub_category_translate (sub_category_id, language_type, name, description)
    (select mc.rn,
            cast('ko' as public.language_type_enum),
            mc.category_ko,
            mc.description_ko
     from sub_categories mc
     union all
     select mc.rn,
            cast('en' as public.language_type_enum),
            mc.category_en,
            mc.description_en
     from sub_categories mc
     where mc.category_en is not null
     union all
     select mc.rn,
            cast('ja' as public.language_type_enum),
            mc.category_ja,
            mc.description_ja
     from sub_categories mc
     where mc.category_ja is not null
     union all
     select mc.rn,
            cast('zh' as public.language_type_enum),
            mc.category_zh,
            mc.description_zh
     from sub_categories mc
     where mc.category_zh is not null);

truncate public.main_category_sub_category;
insert into public.main_category_sub_category (main_category_id, sub_category_id)
select m.rn, s.rn
from main_categories as m
         inner join sub_categories as s on m.category_ko = s.main_category;

/* Update Product */
truncate public.product cascade;
insert into public.product (id,
                            seq,
                            amount,
                            is_event_active,
                            event_start_at,
                            event_end_at,
                            display_on_homepage,
                            code,
                            origin_amount)
    (select rn,
            rn,
            cast(price as numeric),
            case when (main_category = '이벤트') then true else false end,
            start_at,
            end_at,
            case
                when (
                    kr_display_on_homepage = 'O' or
                    en_display_on_homepage = 'O' or
                    ja_display_on_homepage = 'O' or
                    zh_display_on_homepage = 'O'
                    ) then true
                else false end,
            code,
            cast(normal_price as numeric)
     from tmp_products);

truncate public.product_translate;
insert into public.product_translate (product_id,
                                      language_type,
                                      name,
                                      description)
    (select mc.rn,
            cast('ko' as public.language_type_enum),
            mc.ko_name,
            mc.ko_desc
     from tmp_products mc
     where mc.kr_display_on_homepage = 'O'
     union all
     select mc.rn,
            cast('en' as public.language_type_enum),
            mc.en_name,
            mc.en_desc
     from tmp_products mc
     where mc.en_name is not null
       and mc.en_display_on_homepage = 'O'
     union all
     select mc.rn,
            cast('ja' as public.language_type_enum),
            mc.ja_name,
            mc.ja_desc
     from tmp_products mc
     where mc.ja_name is not null
       and mc.ja_display_on_homepage = 'O'
     union all
     select mc.rn,
            cast('zh' as public.language_type_enum),
            mc.zh_name,
            mc.zh_desc
     from tmp_products mc
     where mc.zh_name is not null
       and mc.zh_display_on_homepage = 'O');
;

truncate public.sub_category_product;
insert into public.sub_category_product (sub_category_id, product_id)
select s.rn, p.rn
from tmp_products as p
         inner join sub_categories as s on s.category_ko = ANY (p.sub_categories);

truncate public.event_translate;
truncate public.event cascade;
insert into public.event (id, seq) (select rn,
                                           coalesce(event_order, 99999)
                                    from sub_categories
                                    where main_category = '이벤트');

insert into public.event_translate (event_id, language_type, name, description)
    (select mc.rn,
            cast('ko' as public.language_type_enum),
            category_ko,
            description_ko
     from sub_categories mc
     where main_category = '이벤트'
     union all
     select mc.rn,
            cast('en' as public.language_type_enum),
            category_en,
            description_en
     from sub_categories mc
     where main_category = '이벤트'
       and category_en is not null
     union all
     select mc.rn,
            cast('ja' as public.language_type_enum),
            category_ja,
            description_ja
     from sub_categories mc
     where main_category = '이벤트'
       and category_ja is not null
     union all
     select mc.rn,
            cast('zh' as public.language_type_enum),
            category_zh,
            description_zh
     from sub_categories mc
     where main_category = '이벤트'
       and category_zh is not null);

insert into public.event_product (event_id, product_id)
select s.rn, p.rn
from tmp_products as p
         inner join sub_categories as s on s.category_ko = ANY (p.sub_categories)
where p.main_category = '이벤트';

with empty_sub as
         (select sub_category.id                      as sub_category_id,
                 sub_category_translate.language_type as language_type,
                 sub_category_translate.name          as name
          from sub_category
                   left join sub_category_translate on sub_category.id = sub_category_translate.sub_category_id
          where not exists (select 1
                            from product
                                     left join product_translate on product.id = product_translate.product_id
                                     left join sub_category_product on product.id = sub_category_product.product_id
                            where sub_category.id = sub_category_product.sub_category_id
                              and product_translate.language_type = sub_category_translate.language_type)
          order by sub_category.id)
delete
from sub_category_translate
using empty_sub
where sub_category_translate.sub_category_id = empty_sub.sub_category_id
  and sub_category_translate.language_type = empty_sub.language_type;

with empty_event as
         (select event.id                      as event_id,
                 event_translate.language_type as language_type,
                 event_translate.name          as name
          from event
                   left join event_translate on event.id = event_translate.event_id
          where not exists (select 1
                            from product
                                     left join product_translate on product.id = product_translate.product_id
                                     left join event_product on product.id = event_product.product_id
                            where event.id = event_product.event_id
                              and product_translate.language_type = event_translate.language_type)
          order by event.id)
delete
from event_translate
    using empty_event
where event_translate.event_id = empty_event.event_id
  and event_translate.language_type = empty_event.language_type;


commit;

rollback;
