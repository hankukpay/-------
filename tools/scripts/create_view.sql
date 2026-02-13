DROP VIEW IF EXISTS main_category_view;
CREATE VIEW main_category_view as
select t1.id
     , MAX(t1.seq)                                             as seq
     , MAX(case when t2.language_type = 'ko' then t2.name end) as name_ko
     , MAX(case when t2.language_type = 'en' then t2.name end) as name_en
     , MAX(case when t2.language_type = 'ja' then t2.name end) as name_ja
     , MAX(case when t2.language_type = 'zh' then t2.name end) as name_zh
from main_category t1
         left join main_category_translate t2 on t1.id = t2.main_category_id
group by t1.id
order by t1.id;

DROP VIEW IF EXISTS sub_category_view;
CREATE VIEW sub_category_view as
select t1.id
     , MAX(t1.seq)                                                    as seq
     , MAX(case when t2.language_type = 'ko' then t2.name end)        as name_ko
     , MAX(case when t2.language_type = 'ko' then t2.description end) as description_ko
     , MAX(case when t2.language_type = 'en' then t2.name end)        as name_en
     , MAX(case when t2.language_type = 'en' then t2.description end) as description_en
     , MAX(case when t2.language_type = 'ja' then t2.name end)        as name_ja
     , MAX(case when t2.language_type = 'ja' then t2.description end) as description_ja
     , MAX(case when t2.language_type = 'zh' then t2.name end)        as name_zh
     , MAX(case when t2.language_type = 'zh' then t2.description end) as description_zh
from sub_category t1
         left join sub_category_translate t2 on t1.id = t2.sub_category_id
GROUP BY t1.id
order by t1.id;

DROP VIEW IF EXISTS product_view;
CREATE VIEW product_view as
select t1.id
     , MAX(t1.seq)                                                                   as seq
     , MAX(t1.code)                                                                  as code
     , MAX(t1.amount)                                                                as amount
     , MAX(t1.origin_amount)                                                         as origin_amount
     , bool_or(t1.is_event_active)                                                   as is_event_active
     , MAX(t1.event_start_at)                                                        as event_start_at
     , MAX(t1.event_end_at)                                                          as event_end_at
     , bool_or(t1.display_on_homepage)                                               as display_on_homepage
     , MAX(case when t2.language_type = 'ko' then t2.name end)                       as name_ko
     , MAX(case when t2.language_type = 'ko' then t2.description end)                as description_ko
     , MAX(case when t2.language_type = 'ko' then t2.post_treatment_precautions end) as post_treatment_precautions_ko
     , MAX(case when t2.language_type = 'ko' then t2.other_recommendations end)      as other_recommendations_ko
     , MAX(case when t2.language_type = 'ko' then t2.notes end)                      as notes_ko

     , MAX(case when t2.language_type = 'en' then t2.name end)                       as name_en
     , MAX(case when t2.language_type = 'en' then t2.description end)                as description_en
     , MAX(case when t2.language_type = 'en' then t2.post_treatment_precautions end) as post_treatment_precautions_en
     , MAX(case when t2.language_type = 'en' then t2.other_recommendations end)      as other_recommendations_en
     , MAX(case when t2.language_type = 'en' then t2.notes end)                      as notes_en

     , MAX(case when t2.language_type = 'ja' then t2.name end)                       as name_ja
     , MAX(case when t2.language_type = 'ja' then t2.description end)                as description_ja
     , MAX(case when t2.language_type = 'ja' then t2.post_treatment_precautions end) as post_treatment_precautions_ja
     , MAX(case when t2.language_type = 'ja' then t2.other_recommendations end)      as other_recommendations_ja
     , MAX(case when t2.language_type = 'ja' then t2.notes end)                      as notes_ja

     , MAX(case when t2.language_type = 'zh' then t2.name end)                       as name_zh
     , MAX(case when t2.language_type = 'zh' then t2.description end)                as description_zh
     , MAX(case when t2.language_type = 'zh' then t2.post_treatment_precautions end) as post_treatment_precautions_zh
     , MAX(case when t2.language_type = 'zh' then t2.other_recommendations end)      as other_recommendations_zh
     , MAX(case when t2.language_type = 'zh' then t2.notes end)                      as notes_zh
from product t1
         left join product_translate t2 on t1.id = t2.product_id
group by t1.id
order by t1.id;

DROP VIEW IF EXISTS event_view;
CREATE VIEW event_view as
select t1.id
     , MAX(t1.seq)                                                    as seq
     , MAX(case when t2.language_type = 'ko' then t2.name end)        as name_ko
     , MAX(case when t2.language_type = 'ko' then t2.description end) as description_ko
     , MAX(case when t2.language_type = 'ko' then t2.image end)       as image_ko
     , MAX(case when t2.language_type = 'en' then t2.name end)        as name_en
     , MAX(case when t2.language_type = 'en' then t2.description end) as description_en
     , MAX(case when t2.language_type = 'en' then t2.image end)       as image_en
     , MAX(case when t2.language_type = 'ja' then t2.name end)        as name_ja
     , MAX(case when t2.language_type = 'ja' then t2.description end) as description_ja
     , MAX(case when t2.language_type = 'ja' then t2.image end)       as image_ja
     , MAX(case when t2.language_type = 'zh' then t2.name end)        as name_zh
     , MAX(case when t2.language_type = 'zh' then t2.description end) as description_zh
     , MAX(case when t2.language_type = 'zh' then t2.image end)       as image_zh
from event t1
         left join event_translate t2 on t1.id = t2.event_id
GROUP BY t1.id
order by t1.id;

