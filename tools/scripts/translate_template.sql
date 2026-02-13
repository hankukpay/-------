select "7자리 상품 코드",
       "1차 분류",
       "2차 분류",
       "카테고리 설명",
       "노출 상품명",
       "시술 부가 설명",
       "시술 후 주의사항",
       "기타 (결합 시술 추천 등)",
       "비고",
       "가격"
from seye_product_ko
order by rownumber;

select t1."7자리 상품 코드",
       t2."1차 분류",
       t2."2차 분류",
       t2."카테고리 설명",
       t2."노출 상품명",
       t2."시술 부가 설명",
       t2."시술 후 주의사항",
       t2."기타 (결합 시술 추천 등)",
       t2."비고",
       t1."가격",
       case when t2."7자리 상품 코드" is null then '<<TODO>>' end as "번역 필요"
from seye_product_ko t1
         left join seye_product_ja t2 on t1."7자리 상품 코드" = t2."7자리 상품 코드"
order by t1.rownumber;

select t1."7자리 상품 코드",
       t2."1차 분류",
       t2."2차 분류",
       t2."카테고리 설명",
       t2."노출 상품명",
       t2."시술 부가 설명",
       t2."시술 후 주의사항",
       t2."기타 (결합 시술 추천 등)",
       t2."비고",
       t1."가격",
       case when t2."7자리 상품 코드" is null then '<<TODO>>' end as "번역 필요"
from seye_product_ko t1
         left join seye_product_zh t2 on t1."7자리 상품 코드" = t2."7자리 상품 코드"
order by t1.rownumber;

select t1."7자리 상품 코드",
       t2."1차 분류",
       t2."2차 분류",
       t2."카테고리 설명",
       t2."노출 상품명",
       t2."시술 부가 설명",
       t2."시술 후 주의사항",
       t2."기타 (결합 시술 추천 등)",
       t2."비고",
       t1."가격",
       '<<TODO>>' as "번역 필요"
from seye_product_ko t1
         left join seye_product_en_machine t2 on t1."7자리 상품 코드" = t2."7자리 상품 코드"
order by t1.rownumber;

