from __future__ import annotations

from typing import Any

import streamlit as st

from app.api_service import (
    GraphQLUnauthorizedError,
    ensure_user_context_loaded,
    hospital_contexts,
)
from app.auth_manager import (
    clear_auth_refresh_state,
    clear_auth_session,
    ensure_access_token,
)
from app.config import settings
from app.page_settings_store import (
    PageSettingsStoreError,
    db_configured,
    get_hospital_page_settings,
)


def show_login_required_prompt() -> None:
    if st.session_state.get('_auth_refresh_failed') is True:
        failure = st.session_state.get('_auth_refresh_failure')
        http_status = (
            failure.get('httpStatus')
            if isinstance(failure, dict) and failure.get('kind') == 'http'
            else None
        )
        if http_status in (401, 403):
            st.warning('로그인이 필요합니다.')
        else:
            st.error('세션 갱신에 실패했습니다. 다시 로그인해주세요.')
        if st.button('세션 갱신 재시도', type='secondary'):
            clear_auth_refresh_state()
            st.rerun()
    else:
        st.warning('로그인이 필요합니다.')
    if settings.login_url:
        st.link_button('로그인으로 이동', settings.login_url)


def bootstrap_auth_session(*, stop_on_failure: bool = True) -> bool:
    if not settings.api_base_url and not settings.graphql_url:
        st.error('계속하려면 환경 변수 `API_BASE_URL`(또는 `GRAPHQL_URL`)를 설정해주세요.')
        if stop_on_failure:
            st.stop()
        return False

    access_token = ensure_access_token()
    if not access_token:
        if st.session_state.get('_auth_refresh_pending') is True:
            st.info('세션 갱신 중...')
        else:
            show_login_required_prompt()
        if stop_on_failure:
            st.stop()
        return False

    try:
        ensure_user_context_loaded(access_token=access_token)
    except GraphQLUnauthorizedError:
        clear_auth_session()
        show_login_required_prompt()
        if stop_on_failure:
            st.stop()
        return False
    except Exception as exc:
        st.error(str(exc))
        if stop_on_failure:
            st.stop()
        return False

    return True


def require_hospital_permission(permission: str) -> None:
    if permission not in st.session_state.get('user_permissions', []):
        st.error(
            f"접근 거부: 이 병원에서 '{permission}' 권한이 없습니다."
        )
        st.stop()


def get_current_hospital_access_context() -> dict[str, Any] | None:
    current_id = st.session_state.get('current_hospital')
    if not current_id:
        return None
    for ctx in hospital_contexts():
        if ctx.hospital_id == str(current_id):
            return {
                'hospitalId': ctx.hospital_id,
                'hospitalName': ctx.hospital_name,
                'role': ctx.role,
                'permissions': ctx.permissions,
            }
    return None


def is_dashboard_super_admin() -> bool:
    if st.session_state.get('_user_context_loaded') is not True:
        return False
    user = st.session_state.get('user')
    email = (
        str(user.get('email') or '').strip().lower()
        if isinstance(user, dict)
        else ''
    )
    return bool(email) and email in {item.lower() for item in settings.super_admin_emails}


def require_dashboard_super_admin() -> None:
    if is_dashboard_super_admin() is False:
        st.error('접근 거부: 슈퍼 관리자 전용입니다.')
        st.stop()


def require_hospital_page_enabled(page_key: str) -> None:
    if st.session_state.get('_user_context_loaded') is not True:
        st.error('사용자 정보가 로드되지 않았습니다.')
        st.stop()

    hospital_id = st.session_state.get('current_hospital')
    if not hospital_id:
        st.error('선택된 병원이 없습니다.')
        st.stop()

    if db_configured() is False:
        st.error('이 페이지를 사용할 수 없습니다: 페이지 설정 DB가 구성되지 않았습니다.')
        st.stop()

    try:
        hospital_page_settings = get_hospital_page_settings(str(hospital_id))
    except PageSettingsStoreError as exc:
        st.error('이 페이지를 사용할 수 없습니다: 페이지 설정을 불러오지 못했습니다.')
        st.caption(str(exc))
        st.stop()

    if hospital_page_settings.get(str(page_key), True) is False:
        st.error('이 페이지는 선택된 병원에서 비활성화되어 있습니다.')
        st.stop()
