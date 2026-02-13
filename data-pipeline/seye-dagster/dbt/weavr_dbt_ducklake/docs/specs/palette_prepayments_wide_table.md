# Spec: 선납금(Prepayment) 그레인 와이드 테이블(1 row per `prepayment_id`)

## 배경
- `vw_palette__encounters_enriched_base`, `vw_palette__work_items_customer_base`와 유사하게, **선납금(Prepayment) 거래 내역을 바로 조회/추출할 수 있는 wide table**이 필요하다.
- Palette의 선납금은 `payment`, `encounter`와 1:1로 정합하게 매칭되는 데이터가 아니라, **별도 타임테이블(`palette.public.prepayment`) 기반의 거래 원장(ledger)** 이다.
- 관계: `patient(1) : prepayment(N)` — 한 환자는 여러 건의 선납금 거래(입금/사용/출금/환불)를 가질 수 있다.

## 목표
- `prepayment_id` 단위로 아래 정보를 한 번의 조회로 획득 가능하게 한다.
  - 환자정보(기본 인적/연락/태그/소개자)
  - 차트 바로가기 링크(가능한 경우)
  - 선납금 거래 내역(입금/사용/출금/환불)

## 비목표(범위 밖)
- 원천(Palette Postgres) 스키마 변경.
- 선납금/수납 정산 로직 재정의(예: `payment_item`을 기반으로 선납금 원장을 재구성).
- 선납금과 `payment`/`encounter`의 완전 매칭 보장(원천 자체가 nullable).

## 원천 스키마(요약)
- 테이블: `palette.public.prepayment`
- PK: `id`
- 주요 FK/참조(일부 nullable)
  - `"patientId"` (not null)
  - `"encounterId"` (nullable)
    - `paymentType in ('PAYMENT','REFUND')`인 경우 **항상 존재**
    - `paymentType in ('DEPOSIT','WITHDRAW')`인 경우 **존재하지 않음(null)**
- 시간 컬럼(의미 분리)
  - `"paidAt"` (nullable)
    - `paymentType in ('DEPOSIT','WITHDRAW')`의 거래 시각
    - `paymentType in ('PAYMENT','REFUND')`는 `"paidAt"`을 거래 시각으로 사용하지 않고 `encounter.treatment_at`을 사용
  - `"createdAt"`, `"updatedAt"`, `"deletedAt"`
    - 다른 모델과 동일하게 **row 생성/변경 감지 및 incremental watermark 용도**로만 사용(거래 시간/타임라인 의미로 사용하지 않음)
- 거래 유형: `"paymentType"` (not null)
  - 값: `WITHDRAW`, `REFUND`, `DEPOSIT`, `PAYMENT`
- 정정/대체: `"originId"` (nullable)
  - **`origin_id is null`인 row만 “현재 유효”**하며, `origin_id is not null`은 `deletedAt`과 유사하게 노출 대상에서 제외한다.

## 그레인(Grain)
- 1 row per `prepayment`
  - 그레인 키(권장): `(hospital_id, prepayment_id)`
  - `prepayment_id` = `palette.public.prepayment.id`

## 제안 모델(초안)
- Source 등록: `models/staging/palette/_public__sources.yml`에 `prepayment` 추가
- Staging: `models/staging/palette/stg_palette__prepayments.sql`
  - materialization(권장): `incremental` + `delete+insert`
  - unique_key: `prepayment_id`
- OBT(물리 테이블): `models/mart/palette/presentation/obt_palette__prepayments_enriched_full.sql`
  - materialization(권장): `incremental` + `delete+insert`
  - unique_key(권장): `prepayment_sk`
- View(서빙/조회용): `models/mart/palette/presentation/vw_palette__prepayments_customer_base.sql`
  - `deleted_at is null` AND `origin_id is null`만 노출

## Upstream 의존성(초안)
- 선납금 원장
  - `stg_palette__prepayments` (1 row per prepayment)
- 환자정보/태그
  - `dim_palette__patients`
- encounter 정보(타임라인/링크)
  - `dim_palette__encounters`
    - `paymentType in ('PAYMENT','REFUND')`의 거래 시각은 `encounter.treatment_at`을 사용
    - 차트 링크는 `encounter_id`가 있는 경우에만 생성

## 출력 컬럼(초안)
아래는 “분석/추출 친화적” 컬럼 집합 초안이다.

### 공통/키
- `prepayment_sk`(권장): `generate_surrogate_key(['hospital_id','prepayment_id'])`
- `hospital_id`
- `prepayment_id`
- `patient_id` (Palette PK)
- `encounter_id` (nullable)
- `origin_id` (nullable, 유효성 필터링 용도)

### 환자정보
- 환자번호: `patient_id`
- 환자태그
  - (권장) `patient_tag_fulls_by_top_level_map` (`dim_palette__patients.tag_fulls_by_top_level_map`)
  - (옵션) `patient_tag_fulls_by_top_level` (`dim_palette__patients.tag_fulls_by_top_level`)
- 환자명: `patient_name`
- 대표 연락처: `patient_tel_no`
- 주소: `patient_address`, `patient_address_detail`
- 소개자: `introducer_patient_id`, `introducer_patient_name`

### 차트 바로가기 링크
- `chart_url`
  - 기본(안전): prepayment에 `encounter_id`가 있는 경우만 생성
    - `https://app.pltt.cloud/main/{hospital_id}/diagnosis/chart?e={encounter_id}`
  - (옵션) `encounter_id`가 null인 선납금 거래는 링크를 null로 두고, 소비자가 “최근 encounter”를 조인해 링크를 만들도록 한다.

### 선납금 거래 내역(원장)
#### 거래 시간
- `paid_at`: 원천 `"paidAt"` (DEPOSIT/WITHDRAW의 거래 시각)
- `treatment_at`: `dim_palette__encounters.treatment_at` (PAYMENT/REFUND의 거래 시각)
- `prepayment_timeline_at`(권장): 선납금 타임라인 기준 거래 시각(정렬/집계 기준)
  - `case`
    - `when payment_type in ('DEPOSIT','WITHDRAW') then paid_at`
    - `when payment_type in ('PAYMENT','REFUND') then treatment_at`
  - `end`

#### 거래 유형(`paymentType`)
- `payment_type`: 원천 `"paymentType"`
- `payment_type_ko`(권장 매핑)
  - `DEPOSIT` → `입금`
  - `PAYMENT` → `사용`
  - `WITHDRAW` → `출금`
  - `REFUND` → `환불`

#### 금액
- `amount`: 원천 `amount` (항상 양수)
  - `DEPOSIT`: 충전한 금액(선납금 증가)
  - `WITHDRAW`: 출금한 금액(선납금 감소)
  - `PAYMENT`: 실제 결제에 사용한 금액(선납금 감소)
  - `REFUND`: 결제를 환불한 금액(선납금 증가)
- `prepayment_in_amount`(권장)
  - `case when payment_type in ('DEPOSIT','REFUND') then amount else 0 end`
- `prepayment_out_amount`(권장)
  - `case when payment_type in ('PAYMENT','WITHDRAW') then amount else 0 end`
- `prepayment_delta`(권장, 부호 포함)
  - `case when payment_type in ('DEPOSIT','REFUND') then amount else -amount end`

## 소프트 삭제/노출 정책
- OBT에는 운영 점검/정합성 목적을 위해 삭제 컬럼을 포함한다.
  - `prepayment_deleted_at` (`stg_palette__prepayments.deleted_at`)
  - `patient_deleted_at` (`dim_palette__patients.deleted_at`)
  - `deleted_at`(권장): `least(coalesce(prepayment_deleted_at, max_ts), coalesce(patient_deleted_at, max_ts))`를 null 처리한 값
- 또한 `origin_id is null`인 row만 “현재 유효”로 간주한다.
- View에서는 아래 조건만 노출한다.
  - `deleted_at is null`
  - `origin_id is null`

## Incremental 스코핑(초안)
OBT가 환자정보/태그를 denormalize하므로, **prepayment 변경뿐 아니라 patient 변경도 downstream 재생성**되어야 한다.

- watermark: `max_at = get_watermark_value()`
- affected keys(권장)
  - 변경된 prepayment
    - `stg_palette__prepayments.last_modified_at > max_at`의 `prepayment_id`
  - 변경된 patient(태그/소개자/연락처 등)
    - `dim_palette__patients.last_modified_at > max_at`의 `patient_id` (→ 해당 환자의 전체 prepayment 재생성)
  - 변경된 encounter(접수시간 변경 등)
    - `dim_palette__encounters.last_modified_at > max_at`의 `encounter_id` (→ 해당 encounter를 가진 prepayment 재생성)
- 재생성 범위(권장)
  - 최소: `prepayment_id` 단위 delete+insert로 재생성
  - (옵션) 파생 컬럼(예: 누적 잔액)을 추가하는 경우, affected patient 단위로 “전체 prepayment” 재생성으로 확장

## 태그 rename 처리(운영 정책)
- `tag_full` rename/구조 변경은 `dim_palette__patients`와 동일하게 **주기적 full-refresh**로 reconcile 한다.

## 결정 사항(업데이트)
1) 그레인: `prepayment_id`
2) 원천: `palette.public.prepayment` 사용(별도 타임테이블)
3) `paymentType` 값/매핑 반영: `WITHDRAW/REFUND/DEPOSIT/PAYMENT`
4) 거래 시간: `prepayment_timeline_at = (DEPOSIT/WITHDRAW: paid_at, PAYMENT/REFUND: encounter.treatment_at)`
5) 선납금 증감(`prepayment_delta`)은 `DEPOSIT/REFUND=+amount`, `PAYMENT/WITHDRAW=-amount`
6) 유효 row: `origin_id is null`만 노출(`deletedAt`과 유사)
