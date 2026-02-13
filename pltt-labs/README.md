## Streamlit Hospital Dashboard

Run the app:

`uv sync`

`uv run streamlit run app/main.py`

Required env vars (example):

`API_BASE_URL=https://your-api.example.com`

Or use Streamlit secrets for local dev:

- Copy `.streamlit/secrets.toml.example` → `.streamlit/secrets.toml`
- Put the same keys there (e.g., `API_BASE_URL`)

If your endpoints differ from the defaults:

`GRAPHQL_URL=https://your-api.example.com/graphql`
`AUTH_REFRESH_URL=https://your-api.example.com/api/v1/auth/refresh`

Auth expects a `refresh_token` cookie and refreshes the access token in the browser (via `st.components.v2.component`, so refresh-token rotation via `Set-Cookie` works; requires CORS + credentials if cross-origin). The cookie name is managed by the backend; the Streamlit app does not read it directly.

### Per-hospital page visibility (PostgreSQL)

This app controls per-hospital page access via PostgreSQL (managed by a super admin). Hospital-controlled pages are unavailable if the page settings DB is not configured or fails to load. Note: navigation entries may still be visible; access is enforced on page load.

Required:

- Configure `DATABASES` (env JSON) or `[databases.page_settings_db].url` in `.streamlit/secrets.toml`

Optional:

- `PAGE_SETTINGS_TABLE=hospital_page_settings` (default)
- `SUPER_ADMIN_EMAILS=alice@example.com,bob@example.com`

Multiple databases:

- Configure `DATABASES` (env JSON) or `[databases.<key>]` in `.streamlit/secrets.toml`. The page settings store uses the `page_settings_db` database key by default.

Super admins will see the `Page Access` admin page in the navigation, where they can toggle which pages are exposed for each hospital.

### DuckDB exports (Work Items Export)

This app can query `dbt_pipe.duckdb` locally (default) to preview and export full CSV results for the selected hospital and date range.

Optional:

- `DUCKDB_PATH=/absolute/or/relative/path/to/dbt_pipe.duckdb` (default: `dbt_pipe.duckdb` at the project root)

Manual check:

- Verify `insightRead` users can open `Work Items Export` and non-permitted users are blocked.
- In `Page Access`, disable the page for a hospital and confirm it blocks on access (navigation may still show).
- Run preview for each 기간 option (최근 3개월/이번 달/지난 달/기간 선택).
- Generate CSV and confirm it includes all rows for the selected filters (preview remains limited).
