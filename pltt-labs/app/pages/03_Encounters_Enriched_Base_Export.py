from __future__ import annotations

from datetime import timezone

import streamlit as st

from app.access_control import (
    bootstrap_auth_session,
    get_current_hospital_access_context,
    require_hospital_page_enabled,
    require_hospital_permission,
)
from app.duckdb_helpers.queries.encounters_enriched_base import EncountersEnrichedBaseExportDataset
from app.duckdb_helpers.run_metadata import get_last_successful_dbt_run_started_at
from app.duckdb_helpers.connection import duckdb_file_signature
from app.duckdb_helpers.errors import DuckDbServiceError
from app.exporting.constants import (
    DEFAULT_EXPORT_TTL_SECONDS,
    DEFAULT_LARGE_EXPORT_THRESHOLD,
    KST,
)
from app.exporting.duckdb_queries import get_row_count
from app.exporting.filters import render_period_and_preview_limit_filters
from app.exporting.manager import cleanup_tenant_exports, clear_stale_exports, make_params_hash
from app.exporting.models import ExportRequest
from app.exporting.ui import render_export_actions, render_preview_section


bootstrap_auth_session()
require_hospital_permission('insightRead')
require_hospital_page_enabled('encounters_enriched_base_export')

st.title('포인트/티켓 내역 내보내기')

current = get_current_hospital_access_context() or {}
hospital_id = str(current.get('hospitalId') or '').strip()
hospital_name = str(current.get('hospitalName') or '').strip()

if not hospital_id:
    st.error('선택된 병원이 없습니다.')
    st.stop()

cleanup_tenant_exports(hospital_id=hospital_id, max_age_seconds=DEFAULT_EXPORT_TTL_SECONDS)
dataset = EncountersEnrichedBaseExportDataset()

st.subheader(hospital_name or '선택된 병원')

st.divider()

_spacer_left, filter_col, action_col, _spacer_right = st.columns(
    [1, 2.6, 1.4, 1], gap='large'
)

with filter_col:
    with st.container(border=True):
        st.markdown('#### 조회 조건')
        start_at_utc, end_at_utc, preview_limit = render_period_and_preview_limit_filters(
            dataset_key=dataset.key,
        )

export_req = ExportRequest(
    hospital_id=hospital_id,
    start_at_utc=start_at_utc,
    end_at_utc=end_at_utc,
    filters={},
)
params_hash = make_params_hash(dataset_key=dataset.key, req=export_req)
clear_stale_exports(dataset_key=dataset.key, params_hash=params_hash)

try:
    db_path, db_mtime_ns = duckdb_file_signature()
except DuckDbServiceError as exc:
    st.error(str(exc))
    st.stop()

try:
    row_count = get_row_count(dataset=dataset, req=export_req, db_path=db_path, db_mtime_ns=db_mtime_ns)
except Exception as exc:
    st.error(str(exc))
    st.stop()

last_success_run_started_at_kst = None
last_success_run_started_at = get_last_successful_dbt_run_started_at(db_path=db_path, db_mtime_ns=db_mtime_ns)
if last_success_run_started_at is not None:
    if last_success_run_started_at.tzinfo is None:
        last_success_run_started_at = last_success_run_started_at.replace(tzinfo=timezone.utc)
    last_success_run_started_at_kst = last_success_run_started_at.astimezone(KST)

run_preview = False
with action_col:
    with st.container(border=True):
        st.markdown('#### 실행')
        if last_success_run_started_at_kst is not None:
            st.caption(
                '데이터 업데이트 시간: '
                f"{last_success_run_started_at_kst.strftime('%Y-%m-%d %H:%M:%S')} (KST)"
            )
        else:
            st.caption('데이터 업데이트 시간: 알 수 없음')
        run_preview = render_export_actions(
            dataset=dataset,
            req=export_req,
            hospital_name=hospital_name,
            params_hash=params_hash,
            db_path=db_path,
            db_mtime_ns=db_mtime_ns,
            row_count=row_count,
            ttl_seconds=DEFAULT_EXPORT_TTL_SECONDS,
            large_export_threshold=DEFAULT_LARGE_EXPORT_THRESHOLD,
        )

render_preview_section(
    dataset=dataset,
    req=export_req,
    params_hash=params_hash,
    preview_limit=preview_limit,
    run_preview=run_preview,
    row_count=row_count,
    db_path=db_path,
    db_mtime_ns=db_mtime_ns,
)
