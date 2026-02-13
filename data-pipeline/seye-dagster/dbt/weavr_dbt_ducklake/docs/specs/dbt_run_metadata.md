# Spec: DuckDB 내 dbt run 메타데이터 기록/노출

## 배경
- Streamlit 대시보드에서 “현재 데이터가 언제 만들어졌는지/언제부터 생성이 시작됐는지”를 사용자에게 보여주고 싶다.
- 소스 기반 지표(`max(last_modified_at)`)는 야간/휴일처럼 데이터 변경이 없으면 갱신되지 않을 수 있어, “파이프라인이 실제로 실행됐는지”를 나타내는 값으로는 부족하다.
- 따라서 dbt 실행(run) 자체의 시작 시각(`run_started_at`)을 DuckDB 파일 내부에 함께 기록해, 대시보드가 읽기 전용으로 조회할 수 있게 한다.

## 목표
- dbt run 단위(모델별 아님) 메타데이터를 DuckDB 파일에 **영속 저장**한다.
- Streamlit UI는 DuckDB에서 “마지막 성공 run의 `run_started_at`”을 조회해 표시한다.
- 메타데이터는 DuckDB 파일과 함께 이동/배포되어도 유지된다(파일 내부 테이블).
- 단, **실제 materialization(테이블/뷰/증분 갱신 등)이 발생한 run만 기록**한다(테스트만 수행되거나 no-op인 run은 기록하지 않는다).

## 비목표(범위 밖)
- 모델별 materialization 타이밍 기록(노드 단위 timing).
- 소스별 freshness/최신 변경 시각 산출(`max(last_modified_at)` 집계 등).
- Dagster 이벤트 로그만으로 UI 표시(선택지로는 가능하지만 본 스펙은 DuckDB 메타 테이블에 기록하는 방식).

## 용어 정의
- `run_started_at`: dbt invocation(한 번의 `dbt build/run` 실행)이 시작된 시각.
- `run_finished_at`: dbt invocation이 종료된 시각(정상/비정상 포함).
- `status`:
  - `success`: run 결과가 성공으로 판정된 상태.
  - `failure`: run 결과가 실패로 판정된 상태.
- “마지막 성공 run”: `status='success'` 중 `run_started_at`이 가장 최신인 레코드.
- “materialization 발생”: dbt 결과 중 **관계(relation)를 생성/갱신하는 노드**(예: `model/seed/snapshot`)가 1개 이상 실행된 경우를 의미한다(테스트만 실행된 경우는 제외).

## 설계 개요
### 저장 위치
- DuckDB 내부 스키마: `meta`
- 테이블: `meta.dbt_run_log`

### 기록 주체
- dbt hooks를 사용해 run 종료 시점에 DuckDB에 기록한다.
  - `on-run-end`: **materialization이 발생한 경우에만** run 메타데이터를 기록한다.

> 이유: “materialize 될 때에만 기록” 요구사항을 만족하려면, run 시작 시점에는 materialization 여부를 알 수 없다. 따라서 v1에서는 `on-run-end`에서 조건을 평가한 뒤 기록한다.

## 테이블 스키마
### `meta.dbt_run_log`
- 목적: “이 DuckDB 파일이 마지막으로 어떤 dbt run에 의해 생성/갱신되었는지”를 추적

| 컬럼 | 타입(DuckDB) | 필수 | 설명 |
|---|---:|:---:|---|
| `invocation_id` | `varchar` | Y | dbt invocation 식별자(일반적으로 UUID 문자열). PK 권장 |
| `run_started_at` | `timestamptz` | Y | run 시작 시각(UTC 저장 권장) |
| `run_finished_at` | `timestamptz` | N | run 종료 시각(UTC 저장 권장) |
| `status` | `varchar` | Y | `success`/`failure` |
| `target_name` | `varchar` | N | dbt target name(예: `prod`, `dev`) |
| `profile_name` | `varchar` | N | dbt profile name(예: `weavr_dbt_ducklake`) |
| `project_name` | `varchar` | N | dbt project name |
| `created_at` | `timestamptz` | Y | 레코드 최초 생성 시각 |
| `updated_at` | `timestamptz` | Y | 레코드 마지막 갱신 시각 |

권장 제약/인덱스(개념적):
- PK: `invocation_id`
- (선택) `status`, `run_started_at` 기반 조회가 잦으므로, 데이터가 커질 경우 인덱스 고려

## 기록 로직(권장)
### on-run-end
- 스키마/테이블이 없으면 생성(`create schema if not exists meta;`, `create table if not exists ...`)
- **materialization이 1개 이상 발생한 경우에만** insert:
  - `invocation_id`: dbt 컨텍스트의 `invocation_id`
  - `run_started_at`: dbt 컨텍스트의 `run_started_at`
  - `run_finished_at`: `current_timestamp`
  - `status`: 결과가 성공이면 `success`, 아니면 `failure`
  - `created_at/updated_at`: `current_timestamp`
  - 부가 정보(`target_name/profile_name/project_name`)는 확보 가능한 범위에서만 기록(없으면 null)

성공/실패 판정(권장):
- dbt가 제공하는 `results`에서 `error`/`fail`이 하나라도 있으면 `failure`, 그렇지 않으면 `success`
- 운영상 “부분 성공/스킵”을 분리해야 하면 `success_with_skips` 등 상태 확장 가능하나, v1 범위에서는 `success/failure`로 단순화

materialization 여부 판정(권장):
- `results` 중에서 관계를 생성/갱신하는 노드가 1개 이상 존재하는지로 판정
  - 예: `resource_type in ('model', 'seed', 'snapshot')` 이면서 `status`가 `success`/`fail`/`error` 등으로 “실행됨”을 의미하는 항목이 존재
- 테스트만 실행(`resource_type='test'`)된 경우는 기록하지 않는다.

### 장애/중단 케이스
- dbt 프로세스가 강제 종료되어 `on-run-end`가 실행되지 않으면 레코드가 남지 않는다.
- UI는 “마지막 `success`”만 표시하므로 기능적으로 치명적이지 않다(표시 값이 갱신되지 않음).

## UI 표시 요구사항
### 표시 값
- “데이터 생성 시작(마지막 성공 run_started_at)” 1개 값만 표시한다.
- 표시 시각은 KST로 변환해 보여준다(예: `timezone('Asia/Seoul', run_started_at)` 또는 Python에서 변환).

### 조회 쿼리(예시)
- 마지막 성공 run 시작 시각:
  - `select run_started_at from meta.dbt_run_log where status = 'success' order by run_started_at desc limit 1`

### 예외 처리(권장)
- 테이블/스키마가 없거나 조회 실패 시:
  - UI는 “알 수 없음” 또는 “메타데이터 없음”으로 표시하고 기능은 계속 동작(내보내기/조회는 영향 없음)

## 운영/보관 정책
- 테이블 크기는 작게 유지(권장 중 하나 선택):
  1) 기간 기준: 최근 90일만 보관(`run_started_at < current_timestamp - interval '90 days'` 삭제)
  2) 건수 기준: 최근 N건만 보관(예: 1,000건)
- 보관 정리는 `on-run-end`에서 간단히 수행하거나, 별도 유지보수 작업에서 수행한다.

## 롤아웃(적용 순서)
1) dbt hooks/macro 추가로 `meta.dbt_run_log` 생성 및 기록 시작
2) Streamlit UI에서 마지막 성공 `run_started_at` 조회/표시 추가
3) 운영에서 첫 run 이후 UI에 값 노출 확인

## 참고
- 본 스펙은 “파이프라인 실행 여부/시각”을 위한 메타데이터 기록에 집중한다.
- 소스 freshness(실제 데이터 변경 시각)는 별도 스펙으로 분리하는 것을 권장한다.
