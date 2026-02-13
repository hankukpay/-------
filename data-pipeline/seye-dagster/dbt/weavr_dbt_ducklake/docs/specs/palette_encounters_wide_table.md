# Spec: Encounter 그레인 와이드 테이블(1 row per `encounter_id`)

## 배경
- `models/mart/palette/presentation/obt_palette__work_items_enriched_full.sql`처럼 분석/조회 목적의 “큰 와이드 테이블(denormalized table)”이 추가로 필요하다.
- 본 스펙은 `models/mart/palette/core/dim_palette__encounters.sql`의 row(= `encounter_id`)를 그레인으로 하여, 환자/접수/결제 관련 속성들을 한 row에 붙이는 테이블을 정의한다.
- 관계: `patient(1) : encounter(N)` — 한 환자는 여러 번 방문/접수(`encounter`)할 수 있다.

## 목표
- `encounter_id` 단위로 아래 정보를 한 번의 조회로 획득 가능하게 한다.
  - 환자정보(기본 인적/연락/태그/소개자)
  - 접수정보(태그/보험/담당의/방문목적)
  - 포인트 결제 내역
  - 티켓 결제 내역

## 비목표(범위 밖)
- 원천(Palette Postgres) 스키마 변경.
- 비즈니스 계산 로직(결제/정산) 자체의 변경.
- “모든” 변경 전파를 incremental로 완전 보장(특히 태그 rename은 주기적 full-refresh로 처리).

## 그레인(Grain)
- 1 row per `encounter`
  - 그레인 키(권장): `(hospital_id, encounter_id)`
  - `encounter_id`는 전역 unique이지만, join/key 일관성과 안전성을 위해 `hospital_id`를 함께 사용한다.

## 제안 모델(초안)
- OBT(물리 테이블): `models/mart/palette/presentation/obt_palette__encounters_enriched_full.sql`
- View(서빙/조회용): `models/mart/palette/presentation/vw_palette__encounters_enriched_base.sql`
- materialization(제안): `incremental` + `delete+insert`
- 정렬/클러스터링(제안): `order by hospital_id, treatment_at`

## Upstream 의존성(초안)
- Encounter/Patient
  - `dim_palette__encounters`
  - `dim_palette__patients`
  - `dim_palette__visit_purposes` (방문목적명)
- 포인트
  - `stg_palette__points` (1:N → encounter 단위로 집계 필요)
- 티켓
  - `stg_palette__ticket_purchases` (1:N → encounter 단위로 집계 필요)
  - `stg_palette__ticket_refunds` (1:N → encounter 단위로 집계 필요)

## 출력 컬럼(초안)
아래는 “분석 친화적” 컬럼 집합 초안이다.

### 공통/키
- `encounter_sk`(권장): `generate_surrogate_key(['hospital_id','encounter_id'])`
- `hospital_id`
- `encounter_id`
- `patient_id` (Palette PK)
- `chart_url`: `https://app.pltt.cloud/main/{hospital_id}/diagnosis/chart?e={encounter_id}`

### 환자정보
- 환자번호
  - `patient_id` (Palette PK)
- 환자태그
  - `patient_tag_fulls_by_top_level_map` (`dim_palette__patients.tag_fulls_by_top_level_map`)
  - (옵션) `patient_tag_fulls_by_top_level` (`dim_palette__patients.tag_fulls_by_top_level`)
- 환자명: `patient_name`
- 대표 연락처: `patient_tel_no`
- 주소: `patient_address`, `patient_address_detail`
- 소개자: `introducer_patient_id`, `introducer_patient_name`
  - 출처: `palette.public.patient.introducerPatientId` → `dim_palette__patients.introducer_patient_id`

### 접수정보
- 접수 날짜/시간: `treatment_at` (`palette.public.encounter.medicalTreatmentAt`)
  - 참고: `created_at`은 단순 row 생성시간이며, 유저가 접수시간을 변경할 수 있어 “접수 날짜/시간”으로 쓰지 않는다.
- 접수태그
  - `encounter_tag_fulls_by_top_level_map` (`dim_palette__encounters.tag_fulls_by_top_level_map`)
  - (옵션) `encounter_tag_fulls_by_top_level`
- 보험정보: `claim_type` (`palette.public.encounter.claimType`)
  - 값: `CAR_INSURANCE`, `NHIS_INSURANCE`, `NONE`
- 담당의: `doctor_member_id`, `doctor_name`
- 방문목적/세부목적
  - `purpose_of_visit_id`
  - `visit_purpose_name` (조인: `dim_palette__visit_purposes`)
  - `purpose_of_visit_detail`

### 포인트 결제 내역(Points)
- 1:N(포인트 이벤트) → encounter 단위 집계
- summary만 적재(내역 list/struct 형태 포함하지 않음)
  - `point_use_amount`: `sum(point)` where `usage_type='USE'`
  - `point_charge_amount`: `sum(price)` where `usage_type='CHARGE'`
  - `point_refund_amount`: `sum(price)` where `usage_type='REFUND'`

### 티켓 결제 내역(Ticket Purchases/Refunds)
- 1:N(구매/환불) → encounter 단위 집계
- summary만 적재(내역 list/struct 형태 포함하지 않음)
  - `ticket_purchase_amount`: `sum(stg_palette__ticket_purchases.discount_price)`
  - `ticket_refund_amount`: `stg_palette__ticket_refunds.refund_amount` 합

## 소프트 삭제/노출 정책
- OBT에는 incremental 정합성(영향 범위/재생성) 및 운영 점검을 위해 삭제 컬럼을 포함한다.
  - `encounter_deleted_at` (`dim_palette__encounters.deleted_at`)
  - `patient_deleted_at` (`dim_palette__patients.deleted_at`)
  - `deleted_at`(권장): `least(coalesce(encounter_deleted_at, max_ts), coalesce(patient_deleted_at, max_ts))`
- 분석/서빙용 view에서는 `deleted_at is null`만 노출한다.

## Incremental 스코핑(초안)
OBT 패턴과 유사하게, watermark(`max_at`) 이후 변경된 upstream을 기준으로 “영향 받은 encounter_id”만 재생성한다.

- watermark: `max_at = get_watermark_value()` (기본 overlap 포함)
- affected encounter 후보 집합(초안)
  - `dim_palette__encounters.last_modified_at > max_at`
  - `dim_palette__patients.last_modified_at > max_at`인 환자에 연결된 encounter
  - `stg_palette__points.last_modified_at > max_at`의 `encounter_id`
  - `stg_palette__ticket_purchases.last_modified_at > max_at`의 `encounter_id`
  - `stg_palette__ticket_refunds.last_modified_at > max_at`의 `encounter_id`
- 주의(TBD)
  - `dim_palette__visit_purposes`/의사명 등 “워터마크가 불명확한 작은 차원” 변경은 자동 전파가 어려울 수 있어 운영적으로 reconcile 필요할 수 있다.
  - 태그 rename은 incremental로 전파하지 않고 주기적 full-refresh로 처리한다.

## 태그 rename 처리(운영 정책)
- `tag_full`/tag 구조 변경(rename 등)은 incremental로 “영향 encounter/patient”를 찾기 위해 대용량 `unnest(tag_ids)` 스캔이 필요할 수 있다.
- 본 스펙은 태그 rename을 **주기적 full-refresh**로 처리하는 운영 정책을 따른다.
  - 권장: `dim_palette__encounters`, `dim_palette__patients`, 그리고 본 와이드 테이블을 같은 배치에서 `--full-refresh`.

## 결정 사항(업데이트)
1) OBT/VIEW 모델 구성
   - OBT: `models/mart/palette/presentation/obt_palette__encounters_enriched_full.sql`
   - View: `models/mart/palette/presentation/vw_palette__encounters_enriched_base.sql`
2) 할 일(Encounter To-dos)
   - 본 와이드 테이블 v1 범위에서 제외
3) 포인트 결제 내역
   - `USE/CHARGE/REFUND` 각각을 분리해서 합계 컬럼으로 제공(3개 컬럼)
4) 티켓 결제 내역
   - 구매 합계는 `discount_price` 합으로 계산
