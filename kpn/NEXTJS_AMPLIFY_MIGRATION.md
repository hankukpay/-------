# Next.js + Amplify Hosting 전환 절차/스펙 (Server Action: Mock 우선)

대상: 현재 `index.html` 단일 파일로 구성된 “KPN(페이 포털)” 사이트를 **유지보수 가능한 Next.js 구조**로 전환하고, **AWS Amplify Hosting**으로 배포한다. (전환 과정에서 레거시는 `legacy/index.html`로 이동)  
특히 “문의폼/사업자등록번호 검증/월별 할부 데이터 조회”는 초기에는 **Server Action을 Mock으로 구현**해 UI/흐름을 먼저 고정한다.

---

## 0) 목표 / 비목표

### 목표
- HTML 단일 파일을 **컴포넌트/레이아웃/데이터/서버 로직**으로 분리
- SEO 기본기(메타, OG, sitemap/robots)를 Next.js 표준 방식으로 구축
- “서버 로직이 조금 필요한” 영역을 Next.js **Server Action** 인터페이스로 정의하고, 1차는 **mock**으로 동작
- Amplify Hosting으로 **CI/CD + Preview(선택)** 배포 파이프라인 구성

### 비목표(1차 범위에서 제외)
- Google Sheets/SES 등 외부 리소스 실제 연결(2차에서 수행)
- 관리자 업로드/편집 화면 구축은 **일단 하지 않음**(운영은 **Google Sheets가 관리자 화면 역할**을 수행, 필요 시 추후 별도 Phase)
- 디자인 전면 개편(1차는 기존 정보구조/톤을 Tailwind로 재현)

---

## 1) 권장 기술 스택(1차)

- Framework: **Next.js(App Router)** + TypeScript
- Package manager: **pnpm**
- Styling: **Tailwind CSS(최신 stable, `tailwindcss@latest`)** + **shadcn/ui** (+ 필요 시 `prettier-plugin-tailwindcss`)
- Validation: `zod`(선택, 2차까지 미뤄도 됨)
- Data(1차 Mock): 레포 내 `data/`의 JSON/TS 상수
- Data(2차): **Google Sheets API** (`googleapis`, service account)
- Deploy: **AWS Amplify Hosting(Next.js SSR/Compute 지원 모드)**

> Server Action을 쓰는 순간 정적 export(완전 정적 사이트)와 충돌하기 쉬워서, 배포는 **SSR/서버리스 실행** 전제로 잡는다.

---

## 2) 목표 디렉토리 구조(예시)

> `src/`를 쓰면 루트가 깔끔해져서 추천.

```
.
├─ NEXTJS_AMPLIFY_MIGRATION.md      # 본 스펙 문서
├─ legacy/                          # 레거시 보관(선택 A)
│  └─ index.html
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx                 # 공통 레이아웃 + 메타
│  │  ├─ page.tsx                   # 진입(예: /installments로 리다이렉트)
│  │  ├─ robots.ts                  # robots.txt (metadata route)
│  │  ├─ sitemap.ts                 # sitemap.xml (metadata route)
│  │  ├─ installments/page.tsx      # 탭 1: 무이자 할부 조회
│  │  ├─ guide/page.tsx             # 탭 2: CS 가이드
│  │  ├─ koces/page.tsx             # 탭 3: (예) KOCES 관련 안내/다운로드
│  │  └─ contact/page.tsx           # 탭 4: 문의
│  │  ├─ globals.css                # Tailwind 엔트리 + 최소 커스텀 CSS(토큰/베이스)
│  │  └─ actions/
│  │     ├─ contact.ts              # 문의 접수(1차: mock)
│  │     └─ installments.ts         # 할부 데이터 조회(1차: mock)
│  ├─ components/
│  │  ├─ ui/                        # shadcn/ui 컴포넌트 (자동 생성/추가됨)
│  │  ├─ Header.tsx
│  │  ├─ Footer.tsx
│  │  ├─ InstallmentSearch.tsx      # 'use client' + useActionState
│  │  └─ ContactForm.tsx            # 'use client' + useActionState
│  └─ lib/
│     ├─ brn.ts                     # 사업자등록번호 normalize/검증
│     ├─ env.ts                     # 환경변수/플래그(예: MOCK_MODE)
│     ├─ googleSheets.ts            # Google OAuth(JWT) + Sheets API 호출
│     ├─ kpnSheets.ts               # KPN용 Sheets 파서 + 10분 캐시/last-known-good
│     ├─ lastKnownGoodCache.ts      # last-known-good TTL 캐시 헬퍼
│     ├─ types.ts                   # 공용 타입
│     ├─ utils.ts                   # shadcn 필수 유틸(cn)
├─ data/
│  ├─ mock/
│  │  ├─ brn_allowlist.json         # mock 회원 사업자번호 목록(서버에서만 사용)
│  │  └─ installments.json          # mock 월별/카드사 할부 정보
├─ public/
│  ├─ og.png                        # OG 이미지(선택)
│  └─ favicon.ico
├─ postcss.config.mjs               # Tailwind/PostCSS 설정
├─ components.json                  # shadcn/ui 설정(init 시 생성)
├─ amplify.yml                      # Amplify 빌드 설정
└─ package.json
```

---

## 3) 전환 절차(Phase-by-Phase)

### Phase 1 — Next.js 골격 + UI 마이그레이션(서버 로직은 mock)
1. Next.js 프로젝트 생성(예: App Router + TS + ESLint + Tailwind)
   - 예시(pnpm)
     - `pnpm create next-app@latest . --ts --eslint --app --src-dir --tailwind`
   - 선택 A(확정): **현재 디렉토리(`kpn/`)에 그대로 Next.js를 생성**하고, 레거시 파일은 `legacy/`로 이동해서 보관한다.
   - Tailwind를 “최신 stable”로 맞추고 싶으면(선택)
     - `pnpm up -D tailwindcss@latest postcss@latest autoprefixer@latest`
2. shadcn/ui 초기화 + 필수 컴포넌트 추가
   - init(대화형)
     - `pnpm dlx shadcn@latest init` (또는 `npx shadcn@latest init`)
     - 위 커맨드가 동작하지 않으면 `pnpm dlx shadcn-ui@latest init`로 대체
   - 권장 옵션(스펙)
     - `components`: `src/components`
     - `utils`: `src/lib/utils.ts`
     - `global CSS`: `src/app/globals.css`
     - `tailwind config`: `tailwind.config.ts`
     - `CSS variables`: 사용(권장)
   - 1차에서 주로 쓸 컴포넌트(예시)
     - `pnpm dlx shadcn@latest add button card input label textarea table alert`
     - (선택) 상단 내비게이션을 shadcn으로 구성하면: `pnpm dlx shadcn@latest add navigation-menu`
3. `legacy/index.html`을 기준으로 **페이지/컴포넌트 분해**
   - `app/layout.tsx`에 공통 레이아웃(헤더/내비게이션/푸터)을 구성하고, 탭별로 페이지를 분리
     - `app/installments/page.tsx`, `app/guide/page.tsx`, `app/koces/page.tsx`, `app/contact/page.tsx`
     - `app/page.tsx`는 기본 탭으로 리다이렉트(예: `/installments`)
   - 기존 inline `onclick`, `document.getElementById` 기반 JS는 React state로 치환
4. Tailwind + shadcn 기반 스타일 이관
   - 기존 `<style>...</style>`의 “의미(토큰/컴포넌트 역할)”를 먼저 분류(색상/간격/카드/버튼 등)
   - 공통 토큰은 shadcn 방식(CSS 변수) + Tailwind 테마 확장(`tailwind.config.ts`)으로 정리
   - 반복되는 패턴은 shadcn 컴포넌트(`Button`, `Card`, `Table`, `Alert` 등)를 우선 사용
   - 폰트는 `<link>` 대신 `next/font/google`로 전환 권장(성능/SEO에 유리)
5. 탭을 “URL 기반”으로 분리(SEO/공유)
   - 각 탭은 별도 라우트로 제공(예시)
     - `/installments`, `/guide`, `/koces`, `/contact`
   - 헤더의 탭 UI는 `next/link` 기반 내비게이션으로 구현하고, 현재 경로(`usePathname`)에 따라 active 스타일을 적용한다.
   - 각 페이지별로 `metadata`(title/description/canonical/OG)를 분리해 SEO/공유 품질을 확보한다.
6. Server Action “인터페이스”를 먼저 고정하고, mock 구현으로 연결
   - `membership`: 사업자등록번호 유효성 + 내부목록 비교(1차는 `data/mock/brn_allowlist.json`)
   - `installments`: 월별 할부 데이터 조회(1차는 `data/mock/installments.json`)
   - `contact`: 문의 접수(1차는 로그만 남기고 성공 응답)
7. 에러/로딩 UX 고정
   - 입력 검증 실패, 비회원, 서버 오류, 처리중(loading) 상태 정의
8. SEO 기본 구성
   - `layout.tsx`의 `metadata`로 title/description/canonical/og 기본값
   - `robots.txt`, `sitemap.xml`(정적 라우트 기준) 생성

### Phase 2 — mock 제거, Google Sheets 연동(+ 선택적으로 SES)
- 공통: Google Sheets를 “수동 업데이트 가능한 백오피스”로 사용하고, Next.js 서버에서만 API로 조회/기록
- 공통(캐시): `allowlist`/`installments` 조회는 **10분 캐시**를 기본값으로 두어 쿼터/지연을 줄인다(문의 append는 캐시 X). Sheets 지연/오류 시 **마지막 정상 캐시로 fallback** 한다.
- 문의폼:
  - (A) Google Sheet에 문의 내용을 append(기본)
  - (B) 알림이 필요하면 SES로 메일 발송(선택) + 스팸 방지(hCaptcha) + 레이트리밋
- 내부목록 비교(사업자등록번호 allowlist):
  - Google Sheet의 allowlist 탭을 서버에서 조회 후, 입력 BRN 존재 여부만 반환
- 할부 데이터:
  - Google Sheet의 installments 탭에서 “현재 적용 월/카드사/조건”을 조회해 반환

> 구현 메모: 현재 코드베이스는 `MOCK_MODE=false` + Sheets 환경변수 설정 시 **Sheets 연동 코드까지 포함**되어 있다(미설정/실패 시에는 에러 또는 last-known-good 캐시로 응답).

---

## 4) Server Action 스펙(1차: Mock)

### 공통 규칙
- 입력은 **하이픈 제거 후 숫자 10자리**로 normalize: `"123-45-67890" → "1234567890"`
- 가능한 경우, 사업자등록번호는 **체크섬(검증 알고리즘)** 으로 1차 유효성 검사를 한다(단순 10자리 체크보다 오탐/남용 감소).
- “목록/데이터 원본”은 **절대 클라이언트 번들에 포함되지 않게** 서버 전용 코드에서만 import/read
- Server Action 모듈은 파일 상단에 `"use server"`를 두고, Client Component에서 action을 “호출”하지 말고 폼 `action`/`useActionState`로만 연결한다.
- 응답은 UI가 처리하기 쉬운 “상태 기반”으로 단순화
- allowlist는 “보안 게이트”가 아니라 “문의 유도/안내” 목적이므로, (2차) 과도한 보안 정책은 필수는 아니다(단, 목록 원본은 서버에서만 유지).

### 4.1 `searchInstallmentsAction`
목적: 사업자번호로 회원여부 확인 후, 당월 할부 데이터를 반환

- 입력
  - `brn: string` (사용자 입력)
- 출력(권장 형태)
  - 성공
    - `{ status: "success", monthLabel: "2026-01", rows: Array<{ cardCompany: string; terms: string }>, stale?: true }`
  - 비회원
    - `{ status: "not_member" }`
  - 입력오류
    - `{ status: "invalid_input", message: string }`
  - 서버오류(1차 mock에서는 거의 발생 X)
    - `{ status: "error", message: string }`
- Mock 동작(1차)
  - allowlist에 존재하면 `data/mock/installments.json`의 당월 데이터를 반환
  - 없으면 `not_member`
- Sheets 동작(2차)
  - `allowlist` 탭에서 `active=TRUE` 인 `brn` 목록을 조회(10분 캐시) 후 존재 여부 판정
  - `installments` 탭에서 `month=YYYY-MM` 기준으로 rows를 조회(10분 캐시)
    - 기준 월은 서버의 “현재 월(Asia/Seoul)”을 기본으로 하고, 데이터가 없으면 가장 최신 `month`로 fallback(선택)
  - Sheets 호출이 **timeout/오류**면, 가능한 경우 last-known-good 캐시로 응답하고 `stale: true`를 포함한다(콜드 스타트 등으로 캐시가 없으면 `error`).

UI 연결(권장)
- `InstallmentSearch.tsx`에서 `useActionState`로 폼 제출 → 결과 렌더
- 기존 `alert()` 중심 UX는 가능하면 “인라인 메시지”로 전환

### 4.2 `submitContactAction`
목적: 1:1 문의 접수(1차는 저장/발송 없이 성공 UX만 제공)

- 입력
  - `hospitalName: string`
  - `contactNumber: string`
  - `message: string`
- 출력
  - `{ status: "success" }`
  - `{ status: "invalid_input", message: string }`
  - `{ status: "error", message: string }`
- Mock 동작(1차)
  - 서버에서 `console.info`로만 기록 후 `success`
  - (선택) “mailto fallback 버튼”은 유지 가능

---

## 5) Mock 데이터 스펙(레포 내 `data/mock/*`)

### 5.1 `data/mock/brn_allowlist.json`
```json
{
  "version": 1,
  "updatedAt": "2026-01-01",
  "brns": ["1234567890"]
}
```

### 5.2 `data/mock/installments.json`
```json
{
  "version": 1,
  "month": "2026-01",
  "rows": [
    { "cardCompany": "신한카드", "terms": "2~3개월 무이자 / 10, 12개월 부분무이자" }
  ]
}
```

> 1차는 단일 파일로 시작하고, 필요해지면 `installments/2026-01.json`처럼 월별 파일로 확장한다.

---

## 6) Amplify Hosting 배포 스펙

### 6.0 리포지토리 루트/앱 루트(중요)
이 문서는 “사이트 코드가 있는 폴더(앱 루트)” 기준으로 작성되어 있다.

- 본 프로젝트 전제(확정)
  - 모노레포이며, **사이트(Next.js)는 리포지토리 기준 `kpn/` 폴더**에 위치한다(현재 작업 디렉토리 = `kpn/`).
  - Amplify 설정에서 **App root = `kpn`** 으로 지정한다(권장).
- 참고(대안): App root를 지정하지 못하는 경우 `amplify.yml`에서 `cd kpn` 후 빌드되도록 커맨드/아티팩트 경로를 조정한다.

### 6.1 빌드/아티팩트
- Next.js SSR/Compute 지원 모드 기준(권장)
- `amplify.yml` 예시(프로젝트에 맞춰 조정)

```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - corepack enable
        - pnpm install --frozen-lockfile
    build:
      commands:
        - pnpm run build
  artifacts:
    baseDirectory: .next
    files:
      - '**/*'
  cache:
    paths:
      - .next/cache/**/*
      - node_modules/**/*
      - ~/.pnpm-store/**/*
```

### 6.2 환경변수(예시)
- `SITE_URL=https://example.com` (canonical/OG/robots/sitemap 기준 URL)
- `MOCK_MODE=true` (1차는 true 고정)
- (2차 이후)
  - Google Sheets: `GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`
  - (선택) Range: `GOOGLE_SHEETS_ALLOWLIST_RANGE`, `GOOGLE_SHEETS_INSTALLMENTS_RANGE`, `GOOGLE_SHEETS_CONTACT_APPEND_RANGE`
  - (선택) Cache: `SHEETS_CACHE_TTL_SECONDS=600`
  - (선택) Timeout: `SHEETS_FETCH_TIMEOUT_MS=3000`
  - (선택) SES: `SES_FROM`, `CONTACT_TO`

> 주의: `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`는 보통 멀티라인이므로, 배포 환경에서는 `\n` 이스케이프 형태로 저장하고 런타임에서 실제 개행으로 복원하는 처리가 필요할 수 있다.

---

## 6.3 Google Sheets 설계(2차)

권장: 하나의 스프레드시트에 탭 3개를 두고, **헤더 1행은 고정/보호**한다. 이 스프레드시트가 “관리자 업로드/편집 화면”을 **일단** 대체한다.

### 탭 A) `allowlist`
- 목적: “KPN 사용 병/의원” 사업자등록번호 목록(서버에서만 조회)
- Range(예시): `allowlist!A:C`
- 컬럼(예시)
  - `brn` (텍스트, 하이픈 없는 10자리 권장)
  - `active` (`TRUE/FALSE`)
  - `note` (선택)

### 탭 B) `installments`
- 목적: 월별 무이자/부분무이자 안내 데이터(수동 갱신)
- Range(예시): `installments!A:C`
- 컬럼(예시)
  - `month` (`YYYY-MM`)
  - `cardCompany`
  - `terms`

### 탭 C) `inquiries`
- 목적: 문의폼 제출 내역(append-only)
- Append Range(예시): `inquiries!A:F`
- 컬럼(예시)
  - `createdAt`(ISO)
  - `hospitalName`
  - `contactNumber`
  - `message`
  - `ip`(가능하면)
  - `userAgent`(선택)

### 인증/권한(필수)
- Google Cloud에서 **Service Account** 생성 → Sheets API 활성화 → 키 발급
- 스프레드시트를 service account 이메일에 공유(Viewer/Editor)
- 키/시트 ID는 Amplify의 환경변수로 저장(절대 `NEXT_PUBLIC_` 접두사 사용 금지)

---

## 6.4 Google Sheets 캐시(2차)

목적: Google Sheets API 호출 횟수/지연을 줄이고, Amplify(서버리스) 환경에서의 스파이크를 완화한다.

### 기본 정책(권장)
- 캐시 대상: `allowlist`, `installments` **조회(read)** 만 캐시
- 캐시 비대상: `inquiries` **추가(append)** 는 캐시하지 않음
- TTL: **10분(600초)** (`SHEETS_CACHE_TTL_SECONDS=600`)
- 장애/지연 대응: Sheets 호출이 **timeout/오류**면, 가능한 경우 **마지막 정상 조회 값(last-known-good)** 으로 응답한다.

### 구현 방식(권장)
- Next.js 서버 코드에서 `next/cache`의 `unstable_cache`로 Sheets 조회 함수를 감싼다.
- (선택) `tags`를 함께 지정해, 필요 시 `revalidateTag()`로 수동 무효화할 수 있게 한다.

> 참고: 서버리스 환경에서 캐시는 “인스턴스 단위”로 동작할 수 있으므로, TTL 캐시를 적용해도 항상 100% 히트는 아니다(콜드 스타트에서는 last-known-good가 없을 수 있음). 그래도 Sheets 직접 호출을 크게 줄일 수 있다.

---

## 7) SEO 체크리스트(1차 완료 기준)
- 각 탭 URL(`/installments`, `/guide`, `/koces`, `/contact`)의 타이틀/설명/OG 메타가 SSR HTML에 포함
- `robots.txt` 제공
- `sitemap.xml` 제공(탭 URL 포함)
- `favicon` 및 OG 이미지 설정(선택)

---

## 8) 완료 기준(Definition of Done, Phase 1)
- `legacy/index.html`의 주요 섹션이 Next.js 페이지/컴포넌트로 분리되어 동일 UX로 동작(탭별 URL 제공)
- 사업자번호 입력 → (mock) 회원이면 할부 표가 표시되고, 아니면 비회원 안내가 표시됨
- 문의 제출 → (mock) 성공 상태가 UI에 표시됨
- Amplify Hosting에서 PR/브랜치 빌드가 성공하고, 배포된 URL에서 정상 렌더링됨
