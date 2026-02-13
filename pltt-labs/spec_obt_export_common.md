# OBT 테이블 다운로드 공통화 스펙

## 배경
- OBT 형태의 테이블 다운로드(미리보기 → 전체 생성 → 다운로드) 요구가 늘어날 것으로 예상된다.
- 현재는 페이지별로 상태/보안/UX 로직이 중복되기 쉬워, 공통 모듈로 일관된 패턴을 제공한다.

## 목표
- Streamlit 페이지에서 “필터 입력 + 데이터셋 선택”만 남기고, 다운로드 관련 로직(상태/보안/UX)을 공통화한다.
- 병원(`hospital_id`) 단위 테넌트 격리(파일 저장/다운로드)를 유지하며, 포맷(CSV/XLSX) 추가가 쉬운 구조를 만든다.
- Excel(.xlsx) 제약(행 제한) 및 운영 제약(duckdb excel extension 설치/로드 실패)을 공통 UX로 처리한다.

## 비목표
- XLSX 분할(시트/파일 분할) 기능은 제공하지 않는다. 제한 초과 시 CSV만 허용한다.
- 백그라운드 잡 큐/비동기 워커(Celery 등) 도입, 장기 보관/다운로드 센터 구현.
- “사용자별” 완전 분리(요청 범위는 병원 단위 격리).

## 용어
- Dataset(데이터셋): 다운로드 대상 테이블/리포트(예: work_items_customer).
- Params Hash: 동일 데이터셋/필터/기간 조합을 식별하는 문자열(필터 변경 감지, stale 처리).
- Export State: 생성된 파일의 메타데이터(file_id, file_name, row_count, params_hash, format 등)와 세션 캐시.
- Tenant(테넌트): 병원 단위(`hospital_id`).

## 기능 요구사항
### 공통 사용자 흐름
1) 필터 입력(기간/기타 조건)
2) 예상 행수 계산(row_count)
3) 미리보기 조회(최근 N행 등)
4) 파일 생성(CSV/XLSX) + 다운로드

### 포맷 정책
- CSV: 항상 제공(행 제한 없음).
- XLSX: 아래 조건을 모두 만족할 때만 제공.
  - `row_count <= EXCEL_MAX_DATA_ROWS` (헤더 제외 1,048,575행)
  - DuckDB `excel` extension 사용 가능(운영 환경 사전 설치 후 `LOAD excel` 성공)
- XLSX 제한 초과 시 동작
  - XLSX 생성 버튼 비활성화
  - 안내 메시지 표시(“Excel 제한 초과 → CSV 사용”)
  - XLSX 분할은 하지 않는다.

### 상태/캐시 정책
- 데이터셋+필터 조합이 바뀌면(stale) 기존 생성 파일은 삭제하고 상태를 초기화한다.
- 동일 데이터셋에 대해 포맷별로 최대 1개 파일만 캐시한다(새로 생성 시 이전 파일 삭제).

## 보안/테넌트 격리 요구사항
### 저장 위치/격리
- export 파일은 OS temp 하위 고정 루트(`pltt_labs_exports/`) 아래에 병원별 디렉토리로 분리 저장한다.
- 파일명은 랜덤 `file_id` 기반으로 저장하고, 사용자에게 보여주는 `file_name`(다운로드 파일명)과 분리한다.

### 다운로드/삭제 시 검증
- `file_id`는 32자리 hex만 허용한다.
- `resolve()` + `relative_to(tenant_dir)` 검증으로 테넌트 루트 밖 경로 접근을 차단한다.
- 다운로드 버튼 렌더 전에 현재 `hospital_id` 및 `params_hash`가 export state와 일치하는지 확인한다.

### 권한/접근 통제
- 페이지 진입 시 기존 RBAC(예: `insightRead`) 및 페이지 활성화 체크를 선행한다.
- UI 체크는 보안이 아니며, 백엔드는 JWT/권한을 독립적으로 검증해야 한다(기존 원칙 유지).

### 파일 권한/정리
- 디렉토리 권한 0700, 파일 권한 0600(best-effort).
- TTL(예: 24h) 이후 자동 정리(병원 디렉토리 단위), 정리된 파일은 다운로드 불가.

## 설계(모듈 구조)
### 1) 데이터셋 인터페이스
- `ExportDataset`(Protocol 또는 추상 클래스)
  - `key: str` (예: `"work_items_customer"`)
  - `build_count_query(req) -> str`
  - `build_preview_query(req, limit: int) -> str`
  - `build_export_query(req) -> str` (전체 다운로드용, limit 없음)
  - `filename_prefix(req) -> str`
  - `excel_sheet_name: str` (기본 `"Data"`)

### 2) Export Manager(상태/파일 관리)
- `ExportManager`
  - `make_params_hash(dataset_key, hospital_id, filters...)`
  - `clear_export_state(dataset_key, format)`
  - `resolve_cached_export_file(dataset_key, format) -> (path, file_name, row_count) | None`
  - `cleanup_old_exports(hospital_id, ttl_seconds)` (기존 helper 호출)
  - 세션 키 네이밍 규칙을 캡슐화(예: `export:{dataset_key}:{format}`).

### 3) DuckDB Exporter(포맷별 생성)
- `export_query_to_csv(con, query, output_path)` → 기존 `COPY ...` 활용
- `export_query_to_xlsx(con, query, output_path, sheet_name)` → DuckDB excel extension + `COPY ... (FORMAT XLSX, HEADER TRUE, SHEET ...)`
  - XLSX는 XML에 들어갈 수 없는 제어문자 제거(문자열 컬럼 기준) 로직을 공통 적용

### 4) Streamlit UI 컴포넌트
- `render_export_panel(dataset, req, preview_limit)` 같은 공통 UI 함수
  - row_count 표시, 대용량 확인 체크박스, XLSX 제한 초과 메시지/버튼 비활성화
  - 생성 중 spinner, 생성 완료 후 다운로드 버튼(CSV/XLSX)

## 구현 계획(단계)
1) 공통 모듈(`app/exporting/*`) 추가: models + manager + exporter + ui 골격
2) 기존 페이지 1개(`02_Work_Items_Customer_Export`)를 공통 모듈로 마이그레이션(레퍼런스 구현)
3) 신규 OBT export는 데이터셋 구현 + 얇은 page 스크립트로만 추가
4) 필요 시 다른 페이지들도 순차 마이그레이션

## 수동 체크리스트(공통)
- 병원 A에서 만든 파일이 병원 B에서 다운로드/표시되지 않는다.
- 필터 변경 시 stale 안내 및 기존 파일 삭제가 정상 동작한다.
- 0행/소량/대용량 케이스에서 버튼 상태/메시지가 자연스럽다.
- XLSX는 행 제한 초과 시 비활성화되고 CSV만 가능하다.
- XLSX/CSV 모두 다운로드 파일명이 안전하며(경로 문자 제거), 파일 권한/TTL 정리가 적용된다.

## 결정 사항(기본값)
### `ExportRequest`/필터/params_hash
- `ExportRequest`는 최소 아래 필드를 가진다.
  - `hospital_id`
  - `start_at_utc`, `end_at_utc` (기간 필터는 “요청”에 포함)
  - `filters: dict[str, Any]` (선택, 데이터셋별 추가 필터)
- “기간 컬럼 선택”(예: `created_at` vs `updated_at`) UI가 존재한다면, 선택값은 `filters`에 포함하고 `params_hash`에도 포함한다.
- `params_hash`(= export의 stale 판단 기준)는 아래만 포함한다.
  - `dataset_key`, `hospital_id`, `start_at_utc`, `end_at_utc`, `filters`
  - `preview_limit` 같은 “미리보기 UI 전용 옵션”은 포함하지 않는다.
- `filters`는 hash 안정성을 위해 “정렬 가능한 형태”로만 허용한다(예: `str/int/float/bool/None`, 날짜/시간은 ISO8601 문자열로 정규화, list/tuple는 값 정렬 또는 순서 고정 정책 필요).
- 구현 권장: `json.dumps(..., sort_keys=True, separators=(',', ':'))`로 canonicalize 후 `sha256` hex로 저장.

### 대용량 임계치
- 대용량 확인 임계치는 전역 기본값을 사용한다(예: `DEFAULT_LARGE_EXPORT_THRESHOLD = 200_000`).
- 데이터셋별 override는 제공하지 않는다(필요 시 추후 요구로 추가).

### XLSX 활성화/가용성
- XLSX 기능은 “기능 플래그로 비활성화”하지 않는다(항상 기능 제공 대상).
- 단, 아래 조건을 만족할 때만 XLSX 생성 버튼을 활성화한다.
  - `row_count <= EXCEL_MAX_DATA_ROWS`
  - DuckDB에서 `LOAD excel`이 성공(= 운영 환경에 사전 설치 완료)

### DuckDB excel extension 정책
- 운영에서 extension은 “사전 설치만 허용(LOAD only)”한다.
- 앱 런타임에서는 `INSTALL excel`을 시도하지 않는다.
- extension 미설치/로드 실패 시: XLSX 생성 버튼 비활성화 + 안내 메시지(“서버에 excel extension 사전 설치 필요”)를 표시한다.

### 문자열/JSON 처리(권장 기본)
- XLSX export는 XML 제약 때문에 “금지 제어문자”를 제거해야 한다.
  - 제거 대상(권장): `[\x00-\x08\x0B\x0C\x0E-\x1F]`
- 타입 정책(권장 기본)
  - `VARCHAR`/`JSON`: `CAST(... AS VARCHAR)` 후 위 제어문자 제거
  - 숫자/날짜/시간/불리언 등 스칼라 타입: 타입 유지(Excel에서 숫자/날짜로 인식)
  - 그 외 복합 타입이 포함될 수 있다면: 문자열로 캐스팅 후 제어문자 제거(향후 데이터셋 확장 대비)
- JSON 포맷: “flatten 하지 않고”, 문자열(JSON text)로 내보낸다.

### 에러 메시지/재시도 UX(권장)
- 생성 실패 시 표준 UX:
  - `st.error('파일 생성에 실패했습니다. 잠시 후 다시 시도해 주세요.')`
  - `st.caption(str(exc))`로 상세(민감정보 포함 금지)
- 재시도는 고객 UI에서 별도 “상태 초기화” 버튼을 제공하지 않고, 동일 조건으로 `CSV 생성`/`XLSX 생성`을 다시 눌러 수행한다(생성 시작 시 기존 상태/임시 파일은 정리).
- XLSX 제약으로 비활성화된 경우(행 제한/extension 미설치)는 “에러”가 아니라 “warning/info”로 안내하고 CSV 사용을 유도한다.
