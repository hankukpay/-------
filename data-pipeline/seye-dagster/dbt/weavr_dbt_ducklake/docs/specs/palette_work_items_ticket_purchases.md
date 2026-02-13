# Spec: `obt_palette__work_items_enriched_full` 티켓 구매/환불(work item) 반영

## 배경
- 현재 `models/mart/palette/presentation/obt_palette__work_items_enriched_full.sql`은 `order` / `encounter_to_do` 기반으로만 work item을 구성한다.
- 하지만 **티켓 구매/환불은 order와 유사한 결제 이벤트**인데 `order_v2`에는 기록되지 않는다.
- 티켓 구매/환불을 work item으로 포함해, 주문(오더)와 동일한 형태로 분석/리포팅 가능하게 한다.

## 목표(요구사항)
1) **티켓 구매 내역을 work item으로 추가**한다.
2) **티켓 환불 내역을 work item으로 추가**한다(구매와 별도 row).
3) 티켓 구매/환불의 **코드/명/과세/금액은 ticket_purchase / ticket_refund 원천 컬럼을 사용**한다.
   - `price_detail_paper`는 동일 내용이 업데이트되지만, 티켓 work item 생성에서는 **참조하지 않는다**(불필요한 조인/비용 제거).
4) 환불 금액은 **`ticket_refund_amount` 컬럼으로 표현**하되,
   - 구매 row(`ticket_purchase`)에서는 `ticket_refund_amount=null`
   - 환불 row(`ticket_refund`)에서만 `ticket_refund_amount`가 채워지도록 한다.
5) `ticket_purchase`와 `ticket_refund`는 서로 다른 날/다른 encounter에서 발생할 수 있으므로,
   - **환불은 encounter 기준으로 매칭하지 않고** `ticket_purchase_id` 기준으로 매칭한다.
   - `treatment_at`은 각 row의 `encounter_id`로 조인한 encounter의 값을 유지한다(티켓 테이블의 `medicalTreatmentAt`은 사용하지 않음).

## 범위(Non-goals)
- `fct_palette__payments`의 계산 로직 변경/정합성 개선은 이번 범위가 아니다.
- 티켓 구매/환불을 단일 row로 합쳐 “순매출(net)”만 표현하는 방식(예: 구매 row에 환불 차감 반영)은 이번 범위가 아니다.
- 다운스트림 대시보드/리포트의 라벨(예: “오더 코드”) 수정은 포함하지 않는다.

## 입력 데이터(dbt stg 기준)
현재 `stg_palette__ticket_purchases`, `stg_palette__ticket_refunds`는 필요한 컬럼이 일부 누락되어 있어,
아래 “Staging 모델 변경”을 통해 컬럼을 확장한 뒤 본 스펙을 구현한다.

- 구매: `models/staging/palette/stg_palette__ticket_purchases.sql`
  - (필수 포함) `hospital_id`, `ticket_purchase_id`, `patient_id`, `encounter_id`, `ticket_id`, `ticket_code`, `ticket_name`, `count`, `price`, `discount_price`, `is_taxable`, `coupon_applied_id`, `expired_at`, `created_at`, `updated_at`, `deleted_at`, `last_modified_at`
- 환불: `models/staging/palette/stg_palette__ticket_refunds.sql`
  - (필수 포함) `hospital_id`, `ticket_refund_id`, `patient_id`, `encounter_id`, `ticket_purchase_id`, `refund_amount`, `refunded_at`, `ticket_code`, `ticket_name`, `is_taxable`, `created_at`, `updated_at`, `deleted_at`, `last_modified_at`

## Staging 모델 변경
티켓 work item 구현을 위해 아래 stg 모델에 컬럼을 추가한다(원천 스키마 기준).

### `stg_palette__ticket_purchases`
- 추가 컬럼(예시): `patient_id`, `ticket_id`, `ticket_code`, `ticket_name`, `count`, `price`, `is_taxable`, `expired_at`, `coupon_applied_id`, `ticket_refund_id`
- 매핑:
  - `patient_id` ← `"patientId"`
  - `ticket_id` ← `"ticketId"`
  - `ticket_code` ← `"ticketCode"`
  - `ticket_name` ← `"ticketName"`
  - `count` ← `count`
  - `price` ← `price`
  - `is_taxable` ← `"isTaxable"`
  - `expired_at` ← `"expiredAt"`
  - `coupon_applied_id` ← `"couponAppliedId"`
  - `ticket_refund_id` ← `"ticketRefundId"`

### `stg_palette__ticket_refunds`
- 추가 컬럼(예시): `patient_id`, `refunded_at`, `ticket_code`, `ticket_name`, `is_taxable`
- 매핑:
  - `patient_id` ← `"patientId"`
  - `refunded_at` ← `"refundedAt"`
  - `ticket_code` ← `"ticketCode"`
  - `ticket_name` ← `"ticketName"`
  - `is_taxable` ← `"isTaxable"`

## 출력 스키마 변경(OBT)
대상: `models/mart/palette/presentation/obt_palette__work_items_enriched_full.sql`

### 1) 신규 work_item_type
- `work_item_type='ticket_purchase'` 추가
  - `work_item_id=ticket_purchase_id`
  - `order_id=null`, `encounter_to_do_id=null`
- `work_item_type='ticket_refund'` 추가
  - `work_item_id=ticket_refund_id`
  - `order_id=null`, `encounter_to_do_id=null`

### 2) 신규 컬럼(최소)
- `ticket_purchase_id` (BIGINT): 티켓 구매 식별자
  - `ticket_purchase` row: `ticket_purchase_id = work_item_id`
  - `ticket_refund` row: 환불이 연결된 `ticket_purchase_id`(FK)
- `ticket_refund_amount` (BIGINT): 환불 금액
  - `ticket_purchase` row: 항상 `null`
  - `ticket_refund` row: `refund_amount` 값

## 컬럼 매핑(티켓 구매/환불 row)
티켓 구매를 “오더와 유사한 형태”로 노출하기 위해 기존 오더 컬럼을 재사용한다.

### Ticket purchase row (`work_item_type='ticket_purchase'`)
- `ticket_purchase_id`: `ticket_purchase_id`
- `ticket_refund_amount`: `null`
- `code`: `stg_palette__ticket_purchases.ticket_code`
- `name_ko`: `stg_palette__ticket_purchases.ticket_name`
- `is_taxable`: `stg_palette__ticket_purchases.is_taxable`
- `order_original_total_charge`: `stg_palette__ticket_purchases.price` (할인 전 총액)
- `order_total_charge`: `stg_palette__ticket_purchases.discount_price` (할인 후 총액)
- `is_coupon_used`: `stg_palette__ticket_purchases.coupon_applied_id is not null`

### Ticket refund row (`work_item_type='ticket_refund'`)
- `ticket_purchase_id`: `stg_palette__ticket_refunds.ticket_purchase_id`
- `ticket_refund_amount`: `stg_palette__ticket_refunds.refund_amount` (양수)
- `encounter_id`: `stg_palette__ticket_refunds.encounter_id` (구매 encounter와 다를 수 있음)
- `code`: `stg_palette__ticket_refunds.ticket_code`
- `name_ko`: `stg_palette__ticket_refunds.ticket_name`
- `is_taxable`: `stg_palette__ticket_refunds.is_taxable`
- `order_original_total_charge`: `null`
- `order_total_charge`: `null`
- `is_coupon_used`: `null`
- (선택) `ticket_refunded_at` 신규 컬럼로 `stg_palette__ticket_refunds.refunded_at` 노출(실제 환불 시점 분석용)

## 조인/정합성 원칙
1) 환불은 `ticket_purchase_id` 기준으로만 연결한다.
   - 금지: `ticket_refund.encounter_id = ticket_purchase.encounter_id` 같은 조인(서로 다를 수 있음)
2) 환불은 부분 환불이 가능하나, `ticket_purchase_id`당 환불 이벤트는 최대 1건을 전제로 한다.

## 변환 로직(구현 방향)
### Ticket purchase work item 생성(개요)
- `ticket_purchases_for_work_items` CTE 생성:
  - `hospital_id`, `ticket_purchase_id`, `encounter_id`, `patient_id`, `deleted_at`, `last_modified_at`

### Ticket refund work item 생성(개요)
- `ticket_refunds_for_work_items` CTE 생성:
  - `hospital_id`, `ticket_refund_id`, `ticket_purchase_id`, `encounter_id`, `patient_id`, `refund_amount`, `deleted_at`, `last_modified_at`
- refund row의 `code/name/is_taxable`는 `stg_palette__ticket_refunds`의 값을 사용하고, `order_*_charge` 및 `is_coupon_used`는 `null`로 둔다.

### Work item union
- 기존 `orders`/`encounter_to_dos` 기반 `work_items_joined` 흐름은 유지한다.
- 별도 CTE에서 티켓 구매/환불 work item row를 만들고,
  - `filtered_work_items` 단계에 `union all`로 합쳐 `work_item_sk` 단일 테이블로 만든다.

## Incremental 전략(중요)
이 모델은 `materialized='incremental'` + `delete+insert` 이므로 “영향받는 work_item만” 재계산되도록 범위를 확장한다.

### 영향 대상(티켓 관련)
- `ticket_purchase` work item
  - `stg_palette__ticket_purchases.last_modified_at > max_at` 인 구매
- `ticket_refund` work item
  - `stg_palette__ticket_refunds.last_modified_at > max_at` 인 환불

### 기존 영향 대상 유지
- 기존 로직의 order/to-do/encounter/patient/payment 기반 영향 범위는 그대로 유지한다.

## 테스트/문서화
- `models/mart/palette/presentation/schema.yml`
  - `work_item_type` 설명에 `ticket_purchase`, `ticket_refund` 추가
  - `ticket_purchase_id`, `ticket_refund_amount` description 추가
  - (선택) `work_item_type`에 `accepted_values` 테스트 추가(기존 값 포함)

## 검증(로컬)
- `dbt run --select obt_palette__work_items_enriched_full`
- 샘플 검증 쿼리(예시)
  - `work_item_type='ticket_purchase'` row 수 확인
  - `work_item_type='ticket_refund'` row에서 `ticket_refund_amount > 0` 확인
  - `ticket_purchase`에서 `code/name_ko/is_taxable/order_*_charge` 채워짐 확인
  - `ticket_refund`에서 `order_*_charge` 및 `is_coupon_used`는 `null`이고 `ticket_refund_amount`만 환불 금액으로 채워짐 확인

## 결정 사항
1) `treatment_at`은 encounter의 값을 유지한다(티켓 테이블의 `medicalTreatmentAt`은 사용하지 않음).
2) `ticket_refund_amount`는 `ticket_purchase` row에서는 `null`, `ticket_refund` row에서만 채운다.
3) 환불은 부분 환불이 가능하나, 복수 환불(여러 차례 환불)은 없다(`ticket_purchase_id`당 0..1건).
4) 티켓 금액 매핑은 `ticket_purchase.price` → `order_original_total_charge`, `ticket_purchase.discountPrice` → `order_total_charge`로 한다.
5) `price_detail_paper`는 티켓 work item 생성에서 참조하지 않는다.
6) `ticket_refund` row의 `order_original_total_charge`, `order_total_charge`, `is_coupon_used`는 `null`로 둔다.
