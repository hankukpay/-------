from __future__ import annotations

from pathlib import Path

import streamlit as st

from app.api_service import hospital_contexts
from app.page_registry import page_specs
from app.page_settings_store import (
    PageSettingsStoreError,
    db_configured,
    get_hospital_page_settings,
    upsert_hospital_page_settings,
)
from app.access_control import bootstrap_auth_session, require_dashboard_super_admin


bootstrap_auth_session()
require_dashboard_super_admin()

st.title('페이지 노출 설정(병원별)')
st.caption('병원별로 페이지 노출 여부를 설정합니다. 사용자 권한을 부여하지는 않습니다.')

if db_configured() is False:
    st.error(
        'PostgreSQL 설정이 필요합니다. 환경 변수 `DATABASES`(JSON) 또는 `.streamlit/secrets.toml`의 `[databases.page_settings_db]`를 설정해주세요.'
    )
    st.stop()

app_dir = Path(__file__).resolve().parents[1]
configurable_specs = [s for s in page_specs(app_dir) if s.hospital_controlled]

contexts = hospital_contexts()
if not contexts:
    st.info('이 사용자에게 접근 가능한 병원이 없습니다.')
    st.stop()

by_id = {c.hospital_id: c for c in contexts}
hospital_ids = list(by_id.keys())

hospital_id = st.selectbox(
    '병원',
    options=hospital_ids,
    format_func=lambda hid: by_id[hid].hospital_name,
    key='page_access_admin_hospital_id',
)

try:
    current_settings = get_hospital_page_settings(str(hospital_id))
except PageSettingsStoreError as exc:
    st.error(str(exc))
    st.stop()

user = st.session_state.get('user') or {}
updated_by = str(user.get('email') or user.get('id') or '').strip() or None

with st.form(f'page_access_form:{hospital_id}'):
    st.subheader('페이지')

    to_save: dict[str, bool] = {}
    for spec in configurable_specs:
        enabled = current_settings.get(spec.key, True)
        help_text = '해당 병원에서 이 페이지를 메뉴에 표시할지 설정합니다.'
        to_save[spec.key] = st.checkbox(
            spec.title,
            value=enabled,
            key=f'page_access_enabled:{hospital_id}:{spec.key}',
            help=help_text,
        )

    submitted = st.form_submit_button('저장')

if submitted:
    try:
        upsert_hospital_page_settings(
            hospital_id=str(hospital_id),
            page_settings=to_save,
            updated_by=updated_by,
        )
    except PageSettingsStoreError as exc:
        st.error(str(exc))
        st.stop()

    st.success('저장했습니다.')
    st.rerun()
