# 접수(Encounter) 진료내역서/영수증 프린트(Admin) 기능 스펙

## 배경
- EMR 접수건(= `encounter_id`) 단위로 “청구 항목(오더/티켓 구매 등)”과 “수납/차감(카드/현금/선납금/포인트/할인 등)”을 고객에게 **인쇄 가능한 화면**으로 제공해야 한다.
- 현재 데이터는 아래 dbt 모델로 정리되어 있다.
  - 청구(오더/티켓 구매/환불 등) wide table: `obt_palette__work_items_enriched_full`
    - 파일: `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/mart/palette/presentation/obt_palette__work_items_enriched_full.sql`
  - 수납 집계 fact: `fct_palette__payments`
    - 파일: `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/mart/palette/core/fct_palette__payments.sql`

## 목표
- Streamlit 어드민 페이지에서 `encounter_id` 입력 → 해당 접수의 **진료내역서(= 청구+수납/차감) 화면**을 생성한다.
- 고객에게 전달 가능한 형태로 다음 상세 내역을 제공한다.
  - 청구: 오더, 티켓 구매, 티켓 환불
  - 할인/차감: 쿠폰 할인(오더/티켓 구매), 수납 할인, 포인트 사용, 선납금 사용
  - 결제: 카드 결제, 현금 결제
- 화면을 “프린트(브라우저 출력)” 할 수 있는 **인쇄 최적화 레이아웃(A4)** 를 제공한다.
- 청구/수납 합계가 `fct_palette__payments` 기준으로 정합성 체크되며, 불일치 시 운영자가 즉시 인지할 수 있게 한다.

## 비목표
- 법적/세무용 현금영수증/카드전표 “정식 발급” 기능(승인번호/가맹점 정보/국세청 연동 등).
- 외부 공유/장기 보관용 다운로드 센터, 비동기 잡 큐(Celery 등) 도입.
- 병원 외부(고객) 자체 조회 포털 제공(범위는 어드민 UI 내 출력).

## 사용자/권한
- 대상 사용자: 병원/본사 운영자(어드민).
- 접근 제어:
  - 기존 RBAC를 재사용(예: `insightRead`) + 병원별 페이지 노출 설정(`Page Access`) 적용.
  - 접수 조회는 **현재 선택된 병원 컨텍스트(`hospital_id`) 내부 데이터만** 조회한다.

## 화면(UX) 요구사항
### 1) 입력 영역
- `encounter_id` 텍스트 입력 + 조회 버튼(Enter 제출 지원).
- 입력 검증:
  - 공백 제거, 숫자/문자 혼합 가능(소스 타입에 맞춰 문자열 처리).
  - 미입력/형식 오류/조회 결과 없음에 대해 명확한 에러 메시지.

### 2) 결과 영역(진료내역서)
인쇄물은 “청구 항목”과 “수납/차감 내역”을 분리하고, 상단에 요약을 배치한다.

- 상단 헤더
  - 병원명, 사업자번호(가능 시), 접수/진료일시, `encounter_id`
  - 환자 식별: 환자명/대표 연락처(마스킹 없음)
  - 담당의, 보험정보(가능 시)
- 요약(한눈에 보기)
  - 환자부담금(정산 기준; `fct_palette__payments.patient_charge`), 최종 잔액(= 미수/과납; `patient_balance`)
  - 청구 합계(정가), 쿠폰 할인 합계, 청구 합계(할인 후)
  - 수납 합계(카드/현금), 차감 합계(선납금/포인트/수납할인)
- 청구 항목(라인 아이템)
  - 오더/티켓 구매/티켓 환불을 시간순(또는 코드/분류)으로 표로 표시
  - 각 라인에 `원금(쿠폰 전)`, `쿠폰 할인`, `청구금액(쿠폰 후)` 표시
  - 티켓 구매 라인에는 `총 회차(count)`를 함께 표시(예: `10회`)
  - 티켓 사용/쿠폰 사용 여부는 라벨로 표시
  - (가능 시) 티켓 사용 오더에는 `티켓 사용 회차`(예: `3/10회`)를 함께 표시
- 수납/차감 내역
  - 정산 기준 금액으로 `환자부담금(patient_charge)`를 **별도 라인**으로 표시한다.
  - 카드 결제/현금 결제: 금액(필수), 일시(가능 시)
  - 수납 할인(Discount), 선납금 차감(Prepayment), 포인트 사용(Point): 금액(필수)
  - (선택) 지원금/보험자 부담금이 존재하면 별도 섹션으로 표시
- 하단
  - “인쇄일시”, “담당자(로그인 사용자 이메일/이름)”(가능 시) 표시
  - 주의 문구(예: “본 문서는 참고용이며 정식 영수증/세금계산서가 아닐 수 있음”)

### 3) 출력(프린트) UX
- `프린트` 버튼 제공(브라우저 print dialog 호출).
- “프린트 모드” 지원(선택):
  - URL query param(`?print=1`) 또는 토글로 사이드바/입력 UI를 숨기고 문서 본문만 렌더.
  - A4 기준 여백/폰트/표 border를 print CSS로 최적화.

## 데이터 요구사항 / 소스
### 1) 청구(Work Items)
- 기본 소스: `obt_palette__work_items_enriched_full`
- 필터: `hospital_id = current_hospital_id` AND `encounter_id = input_encounter_id`
- 포함 라인:
  - `work_item_type in ('order', 'ticket_purchase', 'ticket_refund')`
  - `deleted_at is null`
  - 필요 시 `coalesce(is_in_hospital, true) is true`(기존 export view와 동일 정책)
- 제외:
  - `encounter_to_do`(= 오더가 없는 할일/업무 메모 성격)은 진료내역서에 표시하지 않는다.

**참고**
- `ticket_purchase`/`ticket_refund`는 모델에서 `order_id`가 항상 `null`로 설정된다(티켓 라인은 오더와 별개). 따라서 `order_id` 기반 필터를 전체 라인에 적용하면 티켓이 누락될 수 있다.

**필수 컬럼(현 모델 기준)**
- 공통: `hospital_id`, `encounter_id`, `patient_name`, `patient_tel_no`, `treatment_at`
- 항목: `work_item_type`, `code`, `name_ko`
- 금액: `order_original_total_charge`, `order_total_charge`, `ticket_refund_amount`
- 할인/표시: `is_coupon_used`, `is_ticket_used`
- 티켓: (추가) `ticket_purchase_count`(= 구매 총 회차), `ticket_use_round`(= 사용 회차)

**티켓 사용 회차(OBT 포함)**
- 현재 `obt_palette__work_items_enriched_full`에는 `is_ticket_used`만 존재하며, “회차” 정보는 없다.
- 따라서 진료내역서 기능에서 즉석 계산하지 않고, **OBT에 “사용 회차/총 회차”를 포함**하도록 모델을 확장한다.
  - `ticket_use_id`는 오더에서 조회한다: `dim_palette__orders.ticket_use_id` (조인 키: `(hospital_id, order_id)`)
  - `ticket_use`(= 사용 이벤트, encounter 포함)는 `stg_palette__ticket_uses`로 적재한다.
  - 신규 mart 모델에서 아래 로직으로 `ticket_use_round`/`ticket_purchase_count`를 산출 후 OBT에 조인한다.
    - `ticket_use_round`: `row_number() over (partition by hospital_id, ticket_purchase_id order by medical_treatment_at, created_at, ticket_use_id)` (단, `deleted_at is null`만)
    - `ticket_purchase_count`: `stg_palette__ticket_purchases.count`(구매 회수)
  - `deleted_at` 처리:
    - 회차/사용횟수 계산은 `ticket_use.deleted_at is null`인 row만 사용한다(삭제된 사용 이벤트는 무시).
    - `order.ticket_use_id`가 존재하지만 `ticket_use`가 삭제/누락된 경우, “티켓 사용” 라벨만 표시하고 회차는 미표시(데이터 이상으로 취급).

**라인 금액 계산(표시용)**
- `원금(쿠폰 전)`:
  - `order`/`ticket_purchase`: `order_original_total_charge`
  - `ticket_refund`: 0 또는 null
- `쿠폰 할인`:
  - `order`/`ticket_purchase`이고 `order_original_total_charge`/`order_total_charge`가 존재할 때 `order_original_total_charge - order_total_charge`
  - (주의) 쿠폰 외 할인은 별도(수납 할인/포인트/선납금)
- `청구금액(쿠폰 후)`:
  - `order`/`ticket_purchase`: `order_total_charge`
  - `ticket_refund`: `-ticket_refund_amount`(환불은 음수 라인으로 표현)

### 2) 수납 집계(Payments Fact)
- 기본 소스: `fct_palette__payments`
- 필터: `hospital_id = current_hospital_id` AND `encounter_id = input_encounter_id` AND `deleted_at is null`
- 출력(요약용) 권장 지표:
  - `total_charge`, `patient_charge`
  - `patient_payment_amount`(= 카드+현금 합계), `patient_discount_amount`, `patient_prepayment_deduction`, `point_used_amount`
  - `patient_balance`(미수/과납)

**행 수(1:1) 가정**
- `payment_id`와 `encounter_id`는 1:1 이며, 동일 접수 조회 시 `fct_palette__payments`에서 최대 1행이 조회되어야 한다.
- 데이터 이상으로 2행 이상이 조회되면 “데이터 중복” 경고를 표시하고(운영 확인 필요), 화면 노출 방식은 별도 정책으로 정한다(TBD).

### 3) 결제수단 상세(카드/현금)
- Streamlit UI는 `stg_*` 테이블을 직접 조회하지 않고, `fct_palette__payments`만으로 결제수단을 분해해 표시한다.
- 이를 위해 `fct_palette__payments` 모델을 아래처럼 확장/정의한다.
  - `patient_payment_cash_amount`: `payment_item.type='CASH'` 합계
  - `patient_payment_credit_amount`: `payment_item.type='CREDIT'` 합계
  - `patient_payment_amount`: 기존 정의 유지(= cash + credit 합계). 정합성 체크로 일치해야 한다.
  - `patient_charge`: **포인트 차감 전** 환자부담금(정산 기준)
  - `patient_charge_after_point_deduction`: **포인트 차감 후** 환자부담금(기존 `patient_charge` 의미 호환)
- 환불/취소/파생 row 제외 정책은 기존 `fct_palette__payments`와 동일하게 유지한다.
  - 예: `payment_items.deleted_at is null`, `origin_id is null`, `refunded_at is null`, `refunded_item_id is null`

## 정합성 규칙(검증/경고)
- `fct` 기준:
  - `patient_charge - (현금/카드 결제 + 포인트 사용 + 수납할인 + 선납금차감) = patient_balance`
  - `patient_payment_amount = patient_payment_cash_amount + patient_payment_credit_amount`
- 문서 기준 추천 표기(고객용):
  - “청구금액(쿠폰 후)” 합계(Work Items)와 `fct.total_charge`/`fct.patient_charge`가 항상 일치하지 않을 수 있음(보험/지원금/예방접종/포인트 charge 등 포함 범위 차이).
  - 따라서 아래 두 단계로 체크한다.
    1) `fct` 내부 수식(`patient_balance`)은 항상 일치해야 함(모델 내부 정합).
    2) Work Items 기반 청구 합계는 “참고”로 노출하고, `fct`와 차이가 크면 “구성요소 범위 차이” 경고 배너를 표시.
  - `point_used_amount`는 고객에게 “포인트 사용(차감)”으로 **결제수단처럼** 표시하며, `patient_balance` 수식에 포함된다.

## 엣지 케이스
- 접수에 Work Item이 없고 결제만 존재(또는 반대)하는 경우 → 존재하는 섹션만 표시.
- `ticket_refund`만 있는 경우(환불 접수) → 합계가 음수일 수 있음.
- 데이터 이상: 동일 `encounter_id`로 `fct_palette__payments`가 2행 이상 조회되는 경우 → “데이터 중복” 경고 표시(TBD 정책에 따름).
- 데이터 지연:
  - Streamlit 화면에 “데이터 업데이트 시간(마지막 dbt 성공 시간)”을 함께 표시(기존 export 페이지 패턴 재사용).

## 구현(권장 구조) — Streamlit
- 신규 페이지:
  - `pltt-labs/app/pages/05_Encounter_Statement_Print.py` (페이지 키 예: `encounter_statement_print`)
- DuckDB 쿼리 모듈:
  - `pltt-labs/app/duckdb_helpers/queries/encounter_statement.py`
- 렌더링:
  - 본문은 Streamlit 기본 컴포넌트로 렌더(데이터는 기본 escape로 XSS 방지).
  - 인쇄 최적화는 `st.html`로 print CSS를 주입한다(iframe 없이 적용 가능).
  - 프린트 버튼/JS가 필요하면 아래 중 1개를 사용한다.
    - `st.html(..., unsafe_allow_javascript=True)`로 `window.print()` 호출(HTML에는 신뢰된 문자열만 포함).
    - `st.components.v2.component(..., isolate_styles=False)`로 프린트 트리거 컴포넌트 구현.
- 상태/캐시:
  - `(hospital_id, encounter_id, db_mtime_ns)` 기준으로 short TTL 캐시(예: 30~120초) 권장.
  - 병원 전환 시 상태 초기화.

## 데이터 파이프라인 변경(fct 확장)
- 대상 파일:
  - `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/mart/palette/core/fct_palette__payments.sql`
  - `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/mart/palette/core/schema.yml`
- 변경 내용:
  - `stg_palette__payment_items` 기반으로 `patient_payment_cash_amount`, `patient_payment_credit_amount`를 계산/노출한다.
  - `patient_charge`의 의미를 “포인트 차감 전(정산 기준)”으로 재정의하고, 호환을 위해 `patient_charge_after_point_deduction` 컬럼을 추가한다.
- 운영/백필:
  - `fct_palette__payments`는 incremental 모델이므로, 의미 변경/컬럼 추가 후 과거 row에도 값을 채우려면 1회 `--full-refresh`(또는 동등한 백필 절차)가 필요하다.

## 데이터 파이프라인 변경(티켓 사용 회차)
- 목적: 오더에서 티켓 사용 시 “몇 회차 사용인지”를 문서에 표기하기 위함.
- 필요 데이터(소스): `palette.ticket_use`
  - DDL상 `encounterId`, `medicalTreatmentAt`이 `not null`이므로 `medicalTreatmentAt` 기준으로 “몇번째 사용”인지 추정 가능하다.
- 변경:
  - 결과적으로 “티켓 사용 회차”는 **OBT(`obt_palette__work_items_enriched_full`)에 컬럼으로 포함**하여 Streamlit 쿼리가 단순해지도록 한다.
    - 추가 컬럼(예시):
      - `ticket_use_id` (`work_item_type='order'`에서만)
      - `ticket_purchase_id_used` (= `ticket_use.ticket_purchase_id`, `work_item_type='order'`에서만)
      - `ticket_use_round` (`work_item_type='order'`에서만)
      - `ticket_purchase_count` (= `ticket_purchase.count`, `ticket_purchase` 라인 및 ticket 사용 order에서 유효)
  - 대상 파일:
    - `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/staging/palette/_public__sources.yml`
    - `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/staging/palette/stg_palette__ticket_uses.sql`
    - `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/staging/palette/schema.yml`
    - `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/mart/palette/core/fct_palette__ticket_uses.sql` (신규)
    - `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/mart/palette/core/fct_palette__ticket_purchases.sql` (신규)
    - `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/mart/palette/presentation/obt_palette__work_items_enriched_full.sql` (OBT 확장)
    - `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/mart/palette/presentation/schema.yml` (컬럼 문서화)
  - ducklake: `ticket_use` source 추가 + `stg_palette__ticket_uses`(신규)로 적재
  - `ticket_use_round`/`ticket_purchase_count`는 신규 mart 모델(`fct_palette__ticket_uses`, `fct_palette__ticket_purchases`)에서 산출하고, OBT에서 조인해 노출한다.
  - UI에서는 `ticket_use_round/티켓총회차(ticket_purchase_count)` 형태로 표시한다.
  - OBT incremental 반영:
    - `obt_palette__work_items_enriched_full`의 incremental 스코프(`modified_encounter_ids`)에 `fct_palette__ticket_uses`/`fct_palette__ticket_purchases` 변경(`last_modified_at`)으로 영향받은 `encounter_id`를 포함한다.
  - 삭제/정합성 정책:
    - `stg_palette__ticket_uses.deleted_at is null`만 “유효 사용”으로 집계/회차 계산한다.
    - `medical_treatment_at`이 동일한 row가 여러 개일 수 있으므로 tie-break는 `created_at`, `ticket_use_id`를 추가한다.
  - Incremental/백필 고려사항:
    - `stg_palette__ticket_uses`는 `palette_source_scan()`을 사용하며, `updatedAt`/`deletedAt` 기반 `last_modified_at` 워터마크로 incremental 반영된다(소프트 삭제 포함).
    - 신규 모델 추가 시 최초 1회 실행은 전체 적재이며, 이후부터 incremental 범위로 갱신된다.
    - `ticket_use_round`를 mart로 사전 계산(materialize)하므로, window 함수 특성상 `ticket_purchase_id` 파티션 전체에 의존한다.
      - 전략: 변경된 `ticket_purchase_id`를 식별해 해당 구매의 ticket_use 전체를 delete+insert로 재계산(삭제/백데이트 대응).

### 신규 Mart 모델(구현)
티켓 사용 회차/총 회차 계산 및 재사용을 위해 아래 mart 모델을 구현한다.

#### `fct_palette__ticket_uses` (신규)
- 위치(예정): `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/mart/palette/core/fct_palette__ticket_uses.sql`
- 목적: `ticket_use_id` 기반으로 “사용 회차(n)” 및 “총 회차(m)”를 제공해 UI에서 간단히 조인/표시 가능하게 한다.
- Grain: 1 row per `ticket_use_id`
- 입력:
  - `stg_palette__ticket_uses` (usage 이벤트)
  - `stg_palette__ticket_purchases` (`count`=총 회차)
- 주요 컬럼(예시):
  - 키/참조: `ticket_use_id`, `hospital_id`, `ticket_purchase_id`, `encounter_id`
  - 이벤트: `medical_treatment_at`, `option_ids`, `created_at`, `deleted_at`
  - 파생:
    - `ticket_use_round` (nullable; deleted row는 null)
    - `ticket_purchase_count` (= `stg_palette__ticket_purchases.count`)
  - incremental: `last_modified_at`는 **파티션 전체 의존성**을 반영해야 한다.
    - 예: `greatest(ticket_purchase.last_modified_at, max(ticket_use.last_modified_at) over(partition by hospital_id, ticket_purchase_id))`
- 계산 로직:
  - `ticket_use_round`는 `deleted_at is null`인 row만 대상으로 `row_number() over (partition by hospital_id, ticket_purchase_id order by medical_treatment_at, created_at, ticket_use_id)`로 계산한다.
- Incremental 전략:
  - `materialized='incremental'`, `unique_key='ticket_use_id'`, `incremental_strategy='delete+insert'`, `on_schema_change='append_new_columns'`
  - 영향 스코프(핵심): 변경된 `ticket_purchase_id`를 식별한 뒤 해당 purchase의 `ticket_use` 전체를 재계산한다(회차는 파티션 전체 의존).

#### `fct_palette__ticket_purchases` (신규)
- 위치(예정): `data-pipeline/seye-dagster/dbt/weavr_dbt_ducklake/models/mart/palette/core/fct_palette__ticket_purchases.sql`
- 목적: 구매별 총 회차/사용/잔여 및 환불 정보를 재사용 가능하게 제공한다(Statement, CS, 운영 대시보드).
- Grain: 1 row per `ticket_purchase_id`
- 입력:
  - `stg_palette__ticket_purchases`
  - `stg_palette__ticket_refunds`
  - `stg_palette__ticket_uses`
- 주요 컬럼(예시):
  - 키/참조: `ticket_purchase_id`, `hospital_id`, `encounter_id`, `patient_id`, `ticket_id`
  - 티켓 메타: `ticket_code`, `ticket_name`
  - 구매: `count`(=총 회차), `price`, `discount_price`, `coupon_applied_id`, `expired_at`, `created_at`, `deleted_at`
  - 사용/환불(요약):
    - `used_count` (= `ticket_use.deleted_at is null`만 count)
    - `remaining_count` (= `count - used_count`)
    - `refund_amount`, `refunded_at`(가능 시)
  - incremental: `last_modified_at`는 purchase/use/refund 변경을 모두 반영하도록 `greatest(...)`로 산출
- Incremental 전략:
  - `materialized='incremental'`, `unique_key='ticket_purchase_id'`, `incremental_strategy='delete+insert'`, `on_schema_change='append_new_columns'`

## 수용 기준(Acceptance Criteria)
- `encounter_id` 입력 시 해당 접수의 청구 항목과 수납/차감 요약이 표시된다.
- `프린트` 버튼으로 A4 인쇄 시 표/합계가 페이지 폭에 맞게 출력된다.
- 다른 병원 컨텍스트에서 동일 `encounter_id`를 조회해도 데이터가 노출되지 않는다.
- `fct_palette__payments` 기반 합계(환자부담/결제/할인/선납금/잔액)가 화면 요약과 일치한다.
- 결제수단 상세(카드/현금)가 분리 표시되며, `fct.patient_payment_amount = cash + credit` 정합성이 맞는다.
- 티켓 사용 오더가 있는 경우 `티켓 사용 회차(사용 n/총 m)`가 표시된다.
- 정산 영역에 `환자부담금(patient_charge)`가 별도 라인으로 표시되며, `patient_balance`와 수식이 일치한다.

## 수동 체크리스트
- 정상 접수(오더 여러 개 + 카드 결제 1건) 출력 확인
- 쿠폰 적용(원금>청구금액) 케이스에서 라인/합계 할인 표시 확인
- 현금/카드 결제 혼합 시(또는 둘 중 하나만 존재) cash/credit 분리 표시 및 합계 일치 확인
- 선납금 사용/포인트 사용 케이스에서 차감 및 잔액 표시 확인
- 정산 섹션에서 `환자부담금(patient_charge)` 라인 표기 및 잔액 수식 일치 확인
- 티켓 구매/환불 접수 출력 확인
- 티켓 사용 오더(= `ticket_use_id` 존재)에서 회차 표기 확인
- (삭제) `ticket_use.deleted_at`이 있는 사용 이벤트는 회차/사용횟수에서 제외되는지 확인
- (데이터 이상) 동일 `encounter_id`로 결제 row가 2개 이상 조회될 때 경고 표시 확인
- 데이터 업데이트 시간(마지막 dbt 성공 시간) 표시 확인

## 오픈 이슈(TBD)
- (없음) — 본 스펙 범위 내에서 “티켓 사용 회차 OBT 포함”, “환자부담금 라인 표기”, “ticket_purchase mart 구현”까지 확정.
