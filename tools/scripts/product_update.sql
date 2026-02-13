BEGIN;

/* Check */
select distinct "홈페이지 노출 여부"
from product_csv.seye_product_ko;

-- /* Main Category */
drop table if exists main_categories;
create temp table main_categories as
select ko."1차 분류"                                     as ko
     , min(en."1차 분류")                                as en
     , min(ja."1차 분류")                                as ja
     , min(zh."1차 분류")                                as zh
     , row_number() over (order by min(ko.rownumber)) as rn
from product_csv.seye_product_ko ko
         left join product_csv.seye_product_en en on ko."[new] 상품 코드" = en."NEW 상품 코드"
         left join product_csv.seye_product_ja ja on ko."[new] 상품 코드" = ja."NEW 상품 코드"
         left join product_csv.seye_product_zh zh on ko."[new] 상품 코드" = zh."NEW 상품 코드"
group by ko."1차 분류";
select *
from main_categories;
--
insert into public.main_category (id, seq)
select rn, rn
from main_categories
on conflict(id) do update set seq = excluded.seq;

insert into public.main_category_translate (main_category_id, language_type, name) (select mc.rn, cast('ko' as public.language_type_enum), ko
                                                                                    from main_categories mc
                                                                                    union all
                                                                                    select mc.rn, cast('en' as public.language_type_enum), en
                                                                                    from main_categories mc
                                                                                    where en is not null
                                                                                    union all
                                                                                    select mc.rn, cast('ja' as public.language_type_enum), ja
                                                                                    from main_categories mc
                                                                                    where ja is not null
                                                                                    union all
                                                                                    select mc.rn, cast('zh' as public.language_type_enum), zh
                                                                                    from main_categories mc
                                                                                    where zh is not null)
on conflict(language_type, main_category_id) do update set name = excluded.name;
--

/* Sub Category */
drop table if exists sub_categories;
create temp table sub_categories as
select ko."2차 분류"                                     as ko
     , min(ko."카테고리 설명")                              as ko_des
     , min(en."2차 분류")                                as en
     , min(en."카테고리 설명")                              as en_des
     , min(ja."2차 분류")                                as ja
     , min(ja."카테고리 설명")                              as ja_des
     , min(zh."2차 분류")                                as zh
     , min(zh."카테고리 설명")                              as zh_des
     , min(ko."1차 분류")                                as main_category
     , min(ko."이벤트 순서")                               as event_order
     , row_number() over (order by min(ko.rownumber)) as rn
from product_csv.seye_product_ko ko
         left join product_csv.seye_product_en en on ko."[new] 상품 코드" = en."NEW 상품 코드"
         left join product_csv.seye_product_ja ja on ko."[new] 상품 코드" = ja."NEW 상품 코드"
         left join product_csv.seye_product_zh zh on ko."[new] 상품 코드" = zh."NEW 상품 코드"
group by ko."2차 분류";
select *
from sub_categories;

insert into public.sub_category (id, seq)
select rn, coalesce(event_order, 99999)
from sub_categories
on conflict (id) do update set seq = excluded.seq;


insert into public.sub_category_translate (sub_category_id, language_type, name, description)(select mc.rn, cast('ko' as public.language_type_enum), ko, ko_des
                                                                                              from sub_categories mc
                                                                                              union all
                                                                                              select mc.rn, cast('en' as public.language_type_enum), en, en_des
                                                                                              from sub_categories mc
                                                                                              where en is not null
                                                                                              union all
                                                                                              select mc.rn, cast('ja' as public.language_type_enum), ja, ja_des
                                                                                              from sub_categories mc
                                                                                              where ja is not null
                                                                                              union all
                                                                                              select mc.rn, cast('zh' as public.language_type_enum), zh, zh_des
                                                                                              from sub_categories mc
                                                                                              where zh is not null)
on conflict(language_type, sub_category_id) do update set name        = excluded.name,
                                                          description = excluded.description;

truncate public.main_category_sub_category;
insert into public.main_category_sub_category (main_category_id, sub_category_id)
select m.rn, s.rn
from main_categories as m
         left join pg_temp.sub_categories as s on m.ko = s.main_category;

-- /* Product */

drop table if exists tmp_products;
create temp table tmp_products as
select min(ko.rownumber)                                                                           as rn,
       min(ko."1차 분류")                                                                             as main_category,
       array_agg(distinct ko."2차 분류")                                                              as sub_categories,
       min(ko."홈페이지 노출 여부")                                                                        as display_on_homepage,
       ko."[new] 상품 코드"                                                                            as code,
       min(ko.가격)                                                                                  as amount,
       min(ko."노출 상품명")                                                                            as ko_name,
       min(en."노출 상품명")                                                                            as en_name,
       min(ja."노출 상품명")                                                                            as ja_name,
       min(zh."노출 상품명")                                                                            as zh_name,
       min(ko."시술 부가 설명")                                                                          as ko_desc,
       min(en."시술 부가 설명")                                                                          as en_desc,
       min(ja."시술 부가 설명")                                                                          as ja_desc,
       min(zh."시술 부가 설명")                                                                          as zh_desc,
       min(ko."시술 후 주의사항")                                                                         as ko_precautions,
       min(en."시술 후 주의사항")                                                                         as en_precautions,
       min(ja."시술 후 주의사항")                                                                         as ja_precautions,
       min(zh."시술 후 주의사항")                                                                         as zh_precautions,
       min(ko."기타 (결합 시술 추천 등)")                                                                   as ko_recommendations,
       min(en."기타 (결합 시술 추천 등)")                                                                   as en_recommendations,
       min(ja."기타 (결합 시술 추천 등)")                                                                   as ja_recommendations,
       min(zh."기타 (결합 시술 추천 등)")                                                                   as zh_recommendations,
       min(ko."비고")                                                                                as ko_notes,
       min(en."비고")                                                                                as en_notes,
       min(ja."비고")                                                                                as ja_notes,
       min(zh."비고")                                                                                as zh_notes,
       min(ko.시작일)::timestamp AT TIME ZONE 'Asia/Seoul'                                            as start_at,
       (min(ko.종료일)::timestamp AT TIME ZONE 'Asia/Seoul' + interval '1' day - interval '1' second) as end_at

from product_csv.seye_product_ko ko
         left join product_csv.seye_product_en en on ko."[new] 상품 코드" = en."NEW 상품 코드"
         left join product_csv.seye_product_ja ja on ko."[new] 상품 코드" = ja."NEW 상품 코드"
         left join product_csv.seye_product_zh zh on ko."[new] 상품 코드" = zh."NEW 상품 코드"
group by ko."[new] 상품 코드"
order by rn;
select *
from tmp_products;

select "NEW 상품 코드", count(*)
from product_csv.seye_product_zh
group by "NEW 상품 코드"
order by 2 desc
limit 5;
select "NEW 상품 코드", count(*)
from product_csv.seye_product_en
group by "NEW 상품 코드"
order by 2 desc
limit 5;
select "NEW 상품 코드", count(*)
from product_csv.seye_product_ja
group by "NEW 상품 코드"
order by 2 desc
limit 5;
select "[new] 상품 코드", count(*)
from product_csv.seye_product_ko
group by "[new] 상품 코드"
order by 2 desc
limit 5;


truncate public.product cascade;
insert into public.product (id,
                            seq,
                            amount,
                            is_event_active,
                            event_start_at,
                            event_end_at,
                            display_on_homepage,
                            code) (select rn,
                                          rn,
                                          cast(amount as numeric),
                                          case when (main_category = '이벤트') then true else false end,
                                          start_at,
                                          end_at,
                                          case when (display_on_homepage = 'O') then true else false end,
                                          code
                                   from tmp_products)
on conflict (id) do update set seq                 = excluded.seq,
                               amount              = excluded.amount,
                               is_event_active     = excluded.is_event_active,
                               event_start_at      = excluded.event_start_at,
                               event_end_at        = excluded.event_end_at,
                               display_on_homepage = excluded.display_on_homepage,
                               code                = excluded.code;


insert into public.product_translate (product_id,
                                      language_type,
                                      name,
                                      description,
                                      post_treatment_precautions,
                                      other_recommendations,
                                      notes)
    (select mc.rn,
            cast('ko' as public.language_type_enum),
            ko_name,
            ko_desc,
            ko_precautions,
            ko_recommendations,
            ko_notes
     from tmp_products mc
     union all
     select mc.rn,
            cast('en' as public.language_type_enum),
            en_name,
            en_desc,
            en_precautions,
            en_recommendations,
            en_notes
     from tmp_products mc
     where en_name is not null
     union all
     select mc.rn,
            cast('ja' as public.language_type_enum),
            ja_name,
            ja_desc,
            ja_precautions,
            ja_recommendations,
            ja_notes
     from tmp_products mc
     where ja_name is not null
     union all
     select mc.rn,
            cast('zh' as public.language_type_enum),
            zh_name,
            zh_desc,
            zh_precautions,
            zh_recommendations,
            zh_notes
     from tmp_products mc
     where zh_name is not null)
on conflict(language_type, product_id) do update
    set name= excluded.name,
        description = excluded.description,
        post_treatment_precautions = excluded.post_treatment_precautions,
        other_recommendations = excluded.other_recommendations,
        notes = excluded.notes;


truncate public.sub_category_product;
insert into public.sub_category_product (sub_category_id, product_id)
select s.rn, p.rn
from tmp_products as p
         inner join sub_categories as s on s.ko = ANY (p.sub_categories);



select *
from sub_categories
where main_category = '이벤트';

truncate public.event_translate;
truncate public.event cascade;
insert into public.event (id, seq) (select rn,
                                           coalesce(event_order, 99999)
                                    from sub_categories
                                    where main_category = '이벤트');

select *
from public.event_translate;

insert into public.event_translate (event_id, language_type, name, description) (select mc.rn,
                                                                                        cast('ko' as public.language_type_enum),
                                                                                        ko,
                                                                                        ko_des
                                                                                 from sub_categories mc
                                                                                 where main_category = '이벤트'
                                                                                 union all
                                                                                 select mc.rn,
                                                                                        cast('en' as public.language_type_enum),
                                                                                        en,
                                                                                        en_des
                                                                                 from sub_categories mc
                                                                                 where main_category = '이벤트'
                                                                                   and en is not null
                                                                                 union all
                                                                                 select mc.rn,
                                                                                        cast('ja' as public.language_type_enum),
                                                                                        ja,
                                                                                        ja_des
                                                                                 from sub_categories mc
                                                                                 where main_category = '이벤트'
                                                                                   and ja is not null
                                                                                 union all
                                                                                 select mc.rn,
                                                                                        cast('zh' as public.language_type_enum),
                                                                                        zh,
                                                                                        zh_des
                                                                                 from sub_categories mc
                                                                                 where main_category = '이벤트'
                                                                                   and zh is not null)
on conflict(language_type, event_id) do update set name        = excluded.name,
                                                   description = excluded.description;


select *
from public.event_product;

insert into public.event_product (event_id, product_id)
select s.rn, p.rn
from tmp_products as p
         inner join sub_categories as s on s.ko = ANY (p.sub_categories)
where p.main_category = '이벤트';

-- 번역 없는 sub category 삭제
with empty_sub as (select sub_category.id                      as sub_category_id,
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
where sub_category_id in
      (select sub_category_id from empty_sub where language_type = sub_category_translate.language_type);


-- ROLLBACK;
-- COMMIT;
