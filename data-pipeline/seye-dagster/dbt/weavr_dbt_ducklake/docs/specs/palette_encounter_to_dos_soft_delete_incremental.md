# Spec: `encounter_to_do` soft delete(`deletedAt`) 전파 및 incremental 정합성 개선

## 배경
- Palette `encounter_to_do` 소스에 `deletedAt`(soft delete timestamp) 컬럼이 추가되었다.
- 현재 `models/staging/palette/stg_palette__encounter_to_dos.sql`는 `palette_source_scan(..., deleted_at_col=none)`로 설정되어 있어:
  - `deletedAt`을 컬럼으로 적재하지 않고,
  - watermark(`last_modified_at`) 계산 및 incremental 범위(`updatedAt > max_at`)에도 삭제 이벤트가 포함되지 않는다.
- 그 결과, to-do가 삭제되어도 downstream(특히 `obt_palette__work_items_enriched_full`)에서 **삭제 전 to-do 데이터가 계속 노출**될 수 있다.

## 목표
1) `encounter_to_do.deletedAt`을 staging → mart(core) → mart(presentation)까지 전파한다.  
2) 삭제 이벤트가 발생하면 incremental run만으로도 아래를 만족한다.
   - **order work item은 유지**한다.
   - order row에 붙는 to-do 필드(`memo`, `start_at`, `end_at`, `member_names_by_*`)는 **삭제 시점 이후 더 이상 붙지 않게(= null/empty)** 한다.
   - **to-do 단독 work item(`work_item_type='encounter_to_do'`)은 deleted로 간주**되어 서빙 view에서 제외된다.
3) 운영/검증을 위한 메타(삭제 timestamp)를 OBT에 남길지 여부를 명확히 한다.

## 비목표(범위 밖)
- `dim_palette__hospital_members`의 이름/조직 변경 전파(이미 알려진 정합성 리스크는 별도 스펙).
- 원천 hard delete(행 자체가 사라짐)로 인한 누락 복구.
- 기존 order 삭제 정책/의미 변경.

## 영향 모델(변경 대상)
- Staging
  - `models/staging/palette/stg_palette__encounter_to_dos.sql`
  - `models/staging/palette/schema.yml`
- Core mart
  - `models/mart/palette/core/dim_palette__encounter_to_dos.sql`
  - `models/mart/palette/core/schema.yml`
- Presentation mart
  - `models/mart/palette/presentation/obt_palette__work_items_enriched_full.sql`
  - (옵션) `models/mart/palette/presentation/schema.yml` (OBT에 to-do 삭제 메타 컬럼을 노출할 경우)

## 현행 동작(문제 정의)
### 1) 삭제 이벤트 미포착
- `stg_palette__encounter_to_dos`는 `deletedAt` 기반 변경을 incremental 대상으로 삼지 않는다.
- 따라서 `dim_palette__encounter_to_dos` 및 `obt_palette__work_items_enriched_full`도 삭제 이벤트를 트리거로 재계산되지 않을 수 있다.

### 2) downstream 노출 문제
- OBT는 `dim_palette__encounter_to_dos`를 조인해 to-do 관련 필드를 물리화한다.
- to-do가 삭제돼도 해당 join 결과가 계속 남아:
  - order row에서 memo/담당자 등이 계속 보이거나,
  - to-do-only work item이 계속 노출될 수 있다.

## 요구사항(핵심 규칙)
### R1. order 유지
- `order_id`가 존재하는 work item(= order 기반 row)은 to-do가 삭제되어도 **row 자체는 유지**한다.

### R2. to-do 필드 제거
- order row에서 to-do 관련 필드는 **to-do가 active(`deleted_at is null`)일 때만** 붙는다.
- to-do가 삭제되면 order row는 그대로지만, to-do 필드는 null/empty map으로 떨어져야 한다.

### R3. to-do-only work item 제거
- `work_item_type='encounter_to_do'`(order가 없는 to-do-only row)은 to-do 삭제 시 `deleted_at`이 세팅되어 서빙 view(`where deleted_at is null`)에서 제외되어야 한다.

## 제안 변경(설계)
### 1) Staging: `stg_palette__encounter_to_dos`
**핵심**
- `palette_source_scan('encounter_to_do', deleted_at_col=none)` → `palette_source_scan('encounter_to_do')`로 전환
  - `last_modified_at = greatest(updatedAt, deletedAt)`로 계산
  - incremental 범위가 `updatedAt > max_at OR deletedAt > max_at`로 확장됨
- renamed select에 `"deletedAt" as deleted_at` 컬럼을 포함

**스키마 변경 대응**
- `incremental` + `delete+insert`에서 신규 컬럼 추가는 adapter/설정에 따라 실패할 수 있으므로,
  - (권장) `on_schema_change='append_new_columns'`를 추가하거나,
  - (운영) 1회 `--full-refresh`로 stg/dim/OBT를 재생성한다.

### 2) Core: `dim_palette__encounter_to_dos`
**핵심**
- 최종 출력에 `deleted_at` 컬럼을 포함해 soft delete 상태를 유지한다.
- incremental 스코프는 현행대로 `where last_modified_at > max_at`를 사용하되,
  - staging의 `last_modified_at`에 `deleted_at`이 포함되므로 삭제 이벤트도 자연스럽게 트리거된다.

**파생 컬럼 처리(선택)**
- 삭제된 to-do에 대해 `member_names_by_*`를 굳이 계산할 필요가 없다면,
  - `where t1.deleted_at is null` 범위에서만 member_ids unnest/집계를 수행하고,
  - 삭제된 row는 empty map으로 세팅하는 최적화 옵션을 둘 수 있다(성능/비용 관점).

### 3) Presentation: `obt_palette__work_items_enriched_full`
OBT에서 필요한 변화는 2가지다.

#### 3-1) order row에서는 “삭제된 to-do”를 조인하지 않는다 (R2)
- to-do enrichment join을 `deleted_at is null` 조건으로 제한한다.
  - 구현 예시(개념): `left join dim_palette__encounter_to_dos etd on ... and etd.deleted_at is null`
- 결과:
  - to-do가 삭제되면 order row는 유지되지만, `memo/start_at/end_at/member_names_by_*`는 null/empty로 내려온다.

#### 3-2) to-do-only work item은 삭제로 마킹한다 (R3)
- work_item_type이 `encounter_to_do`인 row에 대해서는 to-do의 `deleted_at`을 OBT의 삭제 판단에 반영한다.
  - OBT 내부에서 to-do의 `deleted_at`을 work item 레벨로 들고 와야 함(예: `encounter_to_do_deleted_at`).
  - `final.deleted_at` 계산 시:
    - `work_item_type='encounter_to_do'`인 경우에만 `least(..., encounter_to_do_deleted_at)`를 포함
    - `work_item_type='order'`에서는 to-do 삭제를 `deleted_at`에 포함하지 않음(= order 유지)

**메타 컬럼 노출(옵션)**
- 운영 디버깅을 위해 OBT에 `encounter_to_do_deleted_at`을 컬럼으로 남길지 결정한다.
  - 장점: downstream에서 “왜 to-do-only가 사라졌는지/왜 memo가 비었는지” 추적 가능
  - 단점: OBT 스키마 확장

## Incremental 정합성(전파 경로)
### 삭제 이벤트가 들어왔을 때 기대되는 전파
1) 소스 row에 `deletedAt`이 세팅됨
2) `stg_palette__encounter_to_dos` incremental scan에서 `deletedAt > max_at`로 row가 재수집됨  
   → `deleted_at` 채워지고 `last_modified_at` 갱신
3) `dim_palette__encounter_to_dos`에서 `last_modified_at > max_at`로 해당 key 재생성
4) `obt_palette__work_items_enriched_full` incremental 스코프에서
   - `encounter_to_do_ids_for_work_items` 및 `order_ids_for_work_items`(order_id가 있으면) 경로로 work item 재생성
5) 결과
   - order work item: row는 유지 + to-do 필드는 join 조건에 의해 제거
   - to-do-only work item: `deleted_at`에 to-do 삭제가 반영되어 서빙 view에서 제외

## 롤아웃/백필(권장)
### 1) 1회 백필 필요성
- `deletedAt`이 “이미 과거에 찍혀 있던 row”가 존재할 수 있다.
- 기존 stg/dim 테이블의 watermark가 그 이후로 크게 진행된 상태라면,
  `deletedAt > max_at` 조건에 걸리지 않아 **과거 삭제분이 incremental로는 들어오지 않을 수 있다.**

### 2) 권장 롤아웃
- (권장) 1회 `--full-refresh`로 아래를 재생성하여 soft delete 상태를 정합하게 맞춘다.
  - `stg_palette__encounter_to_dos`
  - `dim_palette__encounter_to_dos`
  - `obt_palette__work_items_enriched_full`
- 이후에는 incremental만으로 삭제 이벤트가 전파된다.

## 검증 체크리스트(수용 기준)
1) 임의의 `encounter_to_do_id`를 soft delete 처리(`deletedAt` 세팅)한 뒤:
   - `stg_palette__encounter_to_dos.deleted_at`이 non-null로 적재된다.
   - `dim_palette__encounter_to_dos.deleted_at`이 non-null로 갱신된다.
2) 동일 to-do가 order에 연결된 케이스:
   - `vw_palette__work_items_customer_base`에서 order row는 남아있다.
   - order row의 `"할 일 메모"` 및 담당자 맵 컬럼이 null/empty로 바뀐다.
3) to-do-only 케이스(order_id null):
   - OBT에서 해당 work_item row는 `deleted_at`이 세팅된다.
   - 서빙 view(`vw_palette__work_items_customer_base`)에서 노출되지 않는다.

## 관련 문서
- `docs/specs/palette_work_items_incremental_correctness.md`의 “to-do 삭제 이벤트 미포착” 항목을 본 스펙으로 대체/업데이트 가능

