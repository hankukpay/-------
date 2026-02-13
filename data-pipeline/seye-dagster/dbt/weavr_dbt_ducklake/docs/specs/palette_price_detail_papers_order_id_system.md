# Spec: `stg_palette__price_detail_papers` order_id 체계(4종) 분리

## 배경
- `models/staging/palette/stg_palette__price_detail_papers.sql`는 `palette.price_detail_paper`의 JSON 배열을 펼쳐 **order 단위의 price detail row**를 생성한다.
- 현재는 `(hospital_id, order_id)` 기준으로 1 row가 되도록 dedupe/sum 처리하며, 스키마 테스트도 `(hospital_id, order_id)` 유니크를 전제로 한다.

## 문제
`price_detail_paper`의 일부 배열은 `order_id`를 **서로 다른 “체계(namespace)”로 사용**한다.

order_id 체계는 아래 4가지로 구분된다.
1) **order_v2 체계**(order_v2와 order_id 공유): `coveredOrders`, `selfBurdenUnder100Orders`, `selfBurden100Orders`, `nonCoveredOrders`
2) **paperOrder 체계**: `paperOrders`
3) **vaccinationOrder 체계**: `vaccinationOrders`
4) **ticketPurchase 체계**: `ticketPurchases`

따라서 `paperOrder / vaccinationOrder / ticketPurchase`는 서로 간(및 order_v2와도) **같은 숫자/값의 order_id가 동시에 존재**할 수 있다.
현 상태의 `(hospital_id, order_id)` dedupe는 서로 다른 체계의 row를 잘못 합쳐 **금액이 섞이거나(sum) 오조인**이 발생할 수 있다.

## 목표(요구사항)
1) `stg_palette__price_detail_papers`에서 **order_id 체계를 분리**해 충돌을 방지한다.
2) **order_v2 체계**는 기존대로 “중복될 경우 sum()” 처리한다.
   - 즉, `covered/self_burden/non_covered` 간 동일 `order_id`는 **같은 order로 보고 합산**한다.
3) **paper/vaccination/ticket**은 서로 다른 체계이므로, `order_id`가 같아도 **절대 합치지 않는다**.
4) 결과적으로 `stg_palette__price_detail_papers`는 **1 row per (hospital_id, order_id_system, order_id)**를 보장한다.

## 범위(Non-goals)
- 원천 JSON 구조 변경/정합성 개선(소스 수정)은 범위 밖이다.
- `order_bucket` 기반의 상세 분류(covered/non_covered 등)를 완전 보존하는 것은 이번 범위가 아니다.
  - 현재도 동일 order_id가 여러 bucket에 있을 때 `any_value(order_bucket)`로 비결정적이므로, “정확한 bucket 분류” 목적에는 부적합하다.

## 제안하는 모델 변경
대상: `models/staging/palette/stg_palette__price_detail_papers.sql`

### 1) 신규 컬럼: `order_id_system`
`order_bucket`(원천 배열 출처)을 기반으로 아래처럼 파생한다.
- `paper_orders` → `order_id_system='paper_orders'`
- `vaccination_orders` → `order_id_system='vaccination_orders'`
- `ticket_purchases` → `order_id_system='ticket_purchases'`
- 그 외(`covered_orders`, `self_burden_*`, `non_covered_orders`) → `order_id_system='order_v2'`

### 2) dedupe/group key 변경
기존 dedupe는 `order_id`만 기준으로 하므로 체계 충돌이 발생한다.

- 변경 전(개념): group by `(hospital_id, encounter_id, order_id)`
- 변경 후(개념): group by `(hospital_id, encounter_id, order_id_system, order_id)`

효과:
- `order_id_system='order_v2'` 내부에서는 동일 `order_id`가 여러 bucket에 존재할 때 **합산(sum)** 유지
- `paper_orders/vaccination_orders/ticket_purchases`는 서로 다른 system이라 **합산되지 않음**

### 3) surrogate key 변경
`order_price_detail_sk` 생성 시 `order_id_system`을 포함한다.
- 변경 전: hash(`hospital_id`, `order_id`)
- 변경 후: hash(`hospital_id`, `order_id_system`, `order_id`)

### 4) 스키마/테스트 변경
대상: `models/staging/palette/schema.yml`
- `dbt_utils.unique_combination_of_columns`를 `(hospital_id, order_id_system, order_id)`로 변경
- 컬럼 문서 추가:
  - `order_id_system`: "Order id namespace. Values: order_v2, paper_orders, vaccination_orders, ticket_purchases."
- 기존 설명("One row per hospital_id/order_id")도 위 키 기준으로 수정

## 다운스트림 영향(필수 대응)
현재 사용처: `models/mart/palette/core/dim_palette__orders.sql`
- `dim_palette__orders`는 `order_v2` 기반 order만 대상이므로,
  - `stg_palette__price_detail_papers` 조인 시 `order_id_system='order_v2'`로 필터링해야 한다.

향후 확장:
- 티켓 구매/환불 work item에서 price_detail을 붙일 때는 `order_id_system='ticket_purchases'`를 사용한다.
- vaccination/paper 계열을 별도 아이템으로 만들 때도 동일하게 해당 system을 사용한다.

## 마이그레이션/배포 주의사항
- `stg_palette__price_detail_papers`의 unique key(=surrogate key)가 변경되므로, 기존 테이블에 **구키(row)**가 남을 수 있다.
- 권장: 배포 시 1회 `dbt run --full-refresh --select stg_palette__price_detail_papers` (또는 상위 build full-refresh)를 수행한다.
  - 이후 `dim_palette__orders` 등 의존 모델도 필요 시 재빌드한다.

## TODO
1) `stg_palette__price_detail_papers.sql`에 `order_id_system` 추가 및 group key/surrogate key 수정
2) `models/staging/palette/schema.yml` 문서/unique test 수정
3) `dim_palette__orders.sql`에서 `order_id_system='order_v2'` 필터 추가
4) 로컬 검증: `dbt build --select stg_palette__price_detail_papers dim_palette__orders`
