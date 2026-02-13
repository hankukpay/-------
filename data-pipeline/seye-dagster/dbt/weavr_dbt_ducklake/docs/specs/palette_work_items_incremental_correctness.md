# Spec: `obt_palette__work_items_enriched_full` Incremental 정합성 점검/개선

## 배경
- `models/mart/palette/presentation/obt_palette__work_items_enriched_full.sql`(이하 OBT)은 분석 서비스(duckdb)에서 직접 조회되는 “물리화된 wide table” 성격이며, `materialized='incremental'` + `delete+insert` 전략으로 운영된다.
- OBT는 아래와 같은 upstream(스테이징/디멘션/팩트) 모델을 조합(조인/denormalize)하고 있어, **incremental 대상 범위(scoping)가 불완전하면 full-refresh 대비 누락/스테일(stale) 데이터가 발생**할 수 있다.
- 특히 최근 티켓 work item(`ticket_purchase`, `ticket_refund`)이 OBT에 추가되면서, 기존 incremental 패턴에서 드러나는 리스크가 커졌다.

## 목표
1) incremental run이 full-refresh 결과와 **동일(또는 정의된 지연 범위 내 동등)** 하도록 정합성 리스크를 명확히 정의한다.
2) OBT 및 upstream 모델에서 “업데이트 전파(변경이 downstream row 재계산을 트리거)”가 누락되는 케이스를 식별하고 개선 옵션을 제시한다.
3) 수정이 필요할 경우, **변경 범위/백필 계획/검증 체크리스트**를 포함한 실행 가능한 개선 스펙을 제공한다.

## 비목표(Non-goals)
- 비즈니스 계산 로직(예: `fct_palette__payments`의 수납 계산) 자체의 정합성 개선.
- Postgres 원천 스키마 변경, 다중 어댑터(Postgres 등) 분기 추가.
- 대시보드/리포트 라벨링/UI 변경(단, 정합성 보장을 위한 컬럼 이동/조인 위치 변경 제안은 포함).

## 현재 의존성 그래프(요약)
OBT 직접 참조:
- `dim_palette__orders`
  - `stg_palette__orders` (incremental)
  - `stg_palette__price_detail_papers` (incremental, pre_hook delete)
- `dim_palette__encounter_to_dos`
  - `stg_palette__encounter_to_dos` (incremental, `deletedAt` 포함)
  - `dim_palette__hospital_members` (table)
    - `stg_palette__hospital_members` (table)
    - `stg_palette__palette_users` (table)
    - `stg_palette__hospital_departments` (table)
    - `stg_palette__hospital_job_groups` (table)
- `dim_palette__encounters`
  - `stg_palette__encounters` (incremental)
  - `stg_palette__patients` (incremental)
  - `stg_palette__tags` (incremental)
  - `dim_palette__hospital_members` (table)
- `dim_palette__patients`
  - `stg_palette__patients` (incremental)
  - `stg_palette__tags` (incremental)
- `fct_palette__payments`
  - `stg_palette__payments` (incremental)
  - `stg_palette__payment_items` (incremental)
  - `stg_palette__subsidy_items` (incremental)
  - `stg_palette__ticket_purchases` (incremental)
  - `stg_palette__ticket_refunds` (incremental)
  - `stg_palette__vaccination_orders` (incremental)
  - `stg_palette__vaccinations` (incremental)
  - `stg_palette__points` (incremental)
- 티켓 work item:
  - `stg_palette__ticket_purchases` (incremental)
  - `stg_palette__ticket_refunds` (incremental)
- `dim_palette__visit_purposes` (view)
  - `stg_palette__visit_purposes` (table)

## 리포지토리의 Incremental 공통 규칙(요약)
- 많은 모델이 `last_modified_at`을 watermark 컬럼으로 사용한다.
  - 스테이징(`palette_source_scan`)에서 기본적으로 `last_modified_at = greatest(updatedAt, deletedAt)`로 계산한다.
- `get_watermark_value()`는 `{{ this }}`의 `max(last_modified_at)`에서 일정 interval(기본 1시간)을 빼서 재조회(overlap)한다.
  - 의도: 늦게 도착한 업데이트/락/지연을 흡수(중복 재조회 허용).
- 대부분 `incremental_strategy='delete+insert'`로 key 단위 재생성(affected key만 delete 후 insert)한다.

## 발견된 정합성 리스크(초안)

### 1) OBT: 티켓 work item “초기 백필 누락” 리스크
**현상**
- OBT가 기존에 존재(orders/to-dos만 적재된 상태)하는 환경에서 티켓 로직이 추가된 후 `--full-refresh` 없이 incremental 실행하면,
  과거 `ticket_purchase` / `ticket_refund`가 OBT에 영구 누락될 수 있다.

**원인**
- `ticket_purchases_for_work_items`, `ticket_refunds_for_work_items`가 incremental 시 `where last_modified_at > '{{ max_at }}'`로 스코프를 제한한다.
- 여기서 `max_at`은 “현재 OBT 테이블”의 watermark로 계산되므로, 기존 OBT의 최신 `last_modified_at` 이후에 수정된 티켓만 들어온다.

**영향**
- “full” OBT에서 티켓 히스토리가 누락(특히 신규 컬럼/신규 타입 추가 시점 이전 데이터).

**대안**
- (운영) 1회 `dbt run --select obt_palette__work_items_enriched_full --full-refresh` 수행 후 정상 incremental로 전환.
- (로직) incremental 범위에 “아직 OBT에 없는 티켓 key”를 포함(예: NOT EXISTS/anti-join로 누락 key 추가).
  - 단, anti-join은 OBT(대형 테이블) 스캔을 유발할 수 있어 운영 비용이 커질 수 있다.

**결정**
- 본 스펙에서는 **운영 1회 백필(=full-refresh 또는 동등한 backfill)** 을 전제로 티켓을 incremental로 전환한다.

---

### 2) OBT: 티켓 row의 “enriched 필드 stale” 리스크(비티켓 테이블 변경)
**현상**
- 티켓 row는 “티켓 테이블 last_modified_at 변화”가 없으면 incremental에서 재선택되지 않는다.
- 그러나 티켓 row가 조인하는 `encounters/patients/payments/visit_purposes` 값이 바뀌면, **OBT 티켓 row의 denormalized 컬럼이 stale**해질 수 있다.
  - 예: `treatment_at`, 환자 정보, 태그/직군, 수납 상태 등

**원인**
- OBT incremental 영향 범위 계산(`modified_encounter_ids`, `modified_patient_ids` 등)은 order/to-do 중심으로 확장되어 있으나,
  티켓 row에 대해 “관련 encounter/patient/payment 변경 시 티켓 row도 재계산” 로직이 없다.

**대안**
- (로직) 티켓 스코프를 “티켓 변경 + 관련 encounter/patient/payment 변경”으로 확장.
  - 예: `ticket_purchases_for_work_items`에 `encounter_id in modified_encounter_ids` 또는 `patient_id in modified_patient_ids`를 OR 조건으로 추가.
  - 환불의 경우 encounter 기준이 달라질 수 있으므로, 환불 row의 `encounter_id`와 구매 row의 `ticket_purchase_id` 관점 모두 검토 필요.

**결정**
- 티켓도 incremental 스코프를 사용하되, **티켓 자체 변경 + 관련 encounter/patient/payment 변경**을 포함하도록 OBT 스코핑을 확장한다.

---

### 3) `dim_palette__encounters`: watermark 계산/스코핑 불일치 + 변경 전파 누락
**현상/원인**
- watermark를 `get_watermark_value()`가 아닌 `run_query("select max(last_modified_at) - interval ... from " ~ this)`로 직접 계산한다.
  - 타겟 테이블이 비어있는 특수 상황에서 `None` 처리 가드가 없어 컴파일/실행 오류 가능.
- incremental 대상 encounter는 `encounters`/`patients` 변경에만 반응한다.
  - `stg_palette__tags`의 tag_full 변경(태그 rename 등)만으로는 기존 encounter row가 재계산되지 않아,
    `tag_fulls_by_top_level_map`이 stale될 수 있다.
  - `dim_palette__hospital_members`(의사명) 변경도 같은 문제로 `doctor_name` stale 가능.

**대안**
- watermark 계산을 `get_watermark_value()`로 통일하고 `max_at is not none` 패턴으로 일관화.
- tags/member 변경 전파 전략 중 하나를 선택:
  - (선호) tags가 바뀐 경우 영향을 받는 encounter_id를 계산해 incremental 범위에 포함
  - (대안) `doctor_name`, `tag_*` 등 변동 가능성이 높은 속성은 dim에서 물리화하지 않고 downstream에서 join
  - (운영 대안) 주기적 full-refresh(또는 선택적 backfill)로 reconcile

---

### 4) `dim_palette__patients`: tag 변경 전파 누락
**현상/원인**
- `stg_palette__tags`의 tag_full 변경은 환자 row 재계산을 트리거하지 않아,
  `tag_fulls_by_top_level_map`이 stale될 수 있다.

**대안**
- (선호) 변경된 tag_id를 포함하는 patient_id를 계산해 incremental 범위에 포함.
- (대안) 태그는 downstream에서 join/lookup(환자 row에 tag_id만 유지).
- (운영 대안) 주기적 full-refresh.

---

### 5) `dim_palette__encounter_to_dos`: member 이름/조직 변경 전파 누락 + 삭제 이벤트 미포착 가능성
**현상/원인**
- to-do row는 `stg_palette__encounter_to_dos.last_modified_at` 변화에만 반응한다.
- `dim_palette__hospital_members`(member_name/department/job_group) 값이 바뀌면,
  기존 to-do의 `member_names_by_*`가 stale될 수 있다.
- `deletedAt`이 반영되지 않으면 soft delete 이벤트가 watermark에 잡히지 않아 stale 노출이 발생할 수 있다.

**대안**
- member/조직 정보가 변동 가능한 데이터라면:
  - to-do 모델에서 이름을 물리화하지 않고 downstream join
  - 또는 멤버/조직 소스에 업데이트 타임스탬프가 있다면 stg를 incremental로 전환해 변경 전파 구현
  - 또는 운영적으로 full-refresh를 수행
 - to-do soft delete 전파는 별도 스펙(`docs/specs/palette_encounter_to_dos_soft_delete_incremental.md`) 참고

---

### 6) `dim_palette__orders`: `price_detail_paper`에서 order row가 “사라지는” 케이스의 stale 위험
**현상/원인**
- `dim_palette__orders`는 `stg_palette__price_detail_papers`를 이용해 `total_charge/original_total_charge`를 채운다.
- 그런데 `price_detail_paper`의 JSON에서 특정 order가 제거되어 `stg_palette__price_detail_papers`에 해당 `(hospital_id, order_id)` row가 “미존재”가 되면,
  affected key 계산이 “현재 stg에 존재하는 row” 기반이라 누락될 수 있다(모델 내 주석에 이미 명시).

**대안**
- affected key 계산을 “price_detail_paper_id 단위”로 확장하고, 변경된 paper에 속했던 order_id를 추적할 수 있는 방법 마련(예: 별도 매핑 테이블/스냅샷/이전 상태와 diff).
- 또는 `dim_palette__orders`의 금액 컬럼을 price_detail 기반으로만 물리화하지 않고 다른 안정적인 원천으로 전환(범위 밖일 수 있음).
- 또는 운영적으로 주기적 full-refresh.

---

### 7) `fct_palette__payments`: 정합성은 비교적 양호하나, “전파 경로” 확인 필요
**관찰**
- ticket/vaccination/points 변경이 encounter를 통해 payment 재계산으로 전파되도록 `modified_encounters`를 포함하고 있어,
  주요 경로는 설계상 커버된다.
- 다만 특정 데이터 이벤트(예: 원천 hard delete, timestamp 미갱신 등)는 어떤 모델에서도 일반적으로 복구 불가하므로 운영 가이드가 필요하다.

## 결정: 옵션 A(Incremental 정합성 최대화)
이 스펙은 **옵션 A**로 진행한다.

### 구현 결정(요약)
1) **태그 변경(태그명/구조) 처리: 주기적 full-refresh**
   - `dim_palette__encounters`, `dim_palette__patients`에서 태그 rename 등은 **incremental 영향 범위 계산에 포함하지 않는다**.
     - 즉 `stg_palette__tags.last_modified_at`을 이용한 “tag 변경 전파”와, tag의 `last_modified_at`을 dim의 `last_modified_at`에 포함하는 방식을 사용하지 않는다.
   - 운영적으로 아래 모델들을 주기적으로 `--full-refresh`하여 reconcile 한다(권장: 동일 배치에서 함께 수행).
     - `dim_palette__encounters`
     - `dim_palette__patients`
     - `obt_palette__work_items_enriched_full` (OBT가 dim의 태그 맵을 물리화하므로 함께 재생성 필요)
   - 이유: 대용량 `encounters/patients`에 대해 `tag_ids`를 `unnest`하여 영향 key를 찾는 방식은 incremental run에서 비용/스필 리스크가 커질 수 있다.
2) **티켓 work item incremental 전환(1회 백필 전제)**
   - 전제: 티켓 타입 도입 이후 **OBT에 1회 백필이 완료**되어 과거 티켓 히스토리가 이미 존재한다.
   - OBT incremental에서 ticket_purchase/refund는 아래 조건을 만족하는 key만 재생성한다.
     - 티켓 자체 변경: `ticket_last_modified_at > max_at`
     - 의존 변경: `encounter_id in modified_encounter_ids` 또는 `patient_id in modified_patient_ids`
   - 효과: 매 run마다 티켓 전체를 재처리하지 않으면서도, encounter/patient/payment 변경으로 인한 티켓 row stale을 방지한다.
3) **멤버/방문목적 이름 변경**
   - 원천에 변경 시각(워터마크)이 없거나, 영향 범위를 계산할 수 없는 테이블(`hospital_member`, `visit_purpose` 등)은
     이번 옵션 A 범위에서 “완전 자동 전파”까지 보장하지 않는다.
   - 필요 시 별도 스펙으로 (1) 변경 시각을 가진 stg로 전환, (2) 영향 범위 매핑 테이블 도입, (3) 주기적 reconcile 중 하나로 확장한다.

## 롤아웃/백필(초안)
1) 본 스펙은 **티켓 1회 백필이 이미 완료된 상태**를 전제로 한다.
   - 신규/재구축 환경에서는 티켓 incremental 전환 전에 1회 백필을 먼저 수행한다.
2) 변경 사항 적용 후:
   - 샘플 병원/기간 기준으로 full-refresh vs incremental 결과 비교
   - 태그 rename 시나리오에서 `dim_*` 및 OBT까지 전파 여부 확인

## 검증 체크리스트(초안)
- `dbt build --select obt_palette__work_items_enriched_full`가 성공한다.
- 동일 시점 스냅샷에서:
  - (full-refresh) 결과와 (incremental) 결과의 row_count 및 주요 지표(금액/상태)가 일치한다.
- 태그/멤버/visit purpose 이름 변경 시:
  - 태그 rename은 incremental로 완전 전파되지 않을 수 있으므로, 주기적 `--full-refresh` 배치에서 갱신된다.
  - 멤버/visit purpose는 값이 OBT에 materialize되어 있다면 incremental에서 갱신되지 않을 수 있다(또는 옵션 B로 join 전환 시 최신으로 조회).
- 티켓 work item:
  - 과거 데이터가 누락 없이 적재된다(백필 이후).
  - 티켓 자체 변경 또는 encounter/patient/payment 변화가 있을 때 티켓 row가 재생성되어 관련 컬럼이 stale되지 않는다.
