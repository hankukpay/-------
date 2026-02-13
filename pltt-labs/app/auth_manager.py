from __future__ import annotations

from uuid import uuid4

import jwt
import streamlit as st

from app.browser_auth_refresh import browser_refresh_access_token
from app.config import settings


_JWT_DECODE_OPTIONS = {
    'verify_signature': False,
    'verify_exp': True,
    'verify_aud': False,
    'verify_iss': False,
    'verify_nbf': False,
    'verify_iat': False,
}


def is_access_token_valid(token: str | None, *, leeway_seconds: int = 30) -> bool:
    if not token:
        return False

    try:
        jwt.decode(
            token,
            options=_JWT_DECODE_OPTIONS,
            leeway=-abs(int(leeway_seconds)),
        )
    except jwt.InvalidTokenError:
        return False

    return True


def clear_auth_refresh_state() -> None:
    for key in (
        '_auth_refresh_pending',
        '_auth_refresh_failed',
        '_auth_refresh_failure',
        '_auth_refresh_request_id',
    ):
        st.session_state.pop(key, None)


def clear_auth_session() -> None:
    clear_auth_refresh_state()
    for key in (
        'access_token',
        'hospitals',
        'current_hospital',
        'user_permissions',
        'current_role',
        'user',
        '_user_context_loaded',
    ):
        st.session_state.pop(key, None)


def ensure_access_token() -> str | None:
    state = st.session_state
    token = state.get('access_token')
    if isinstance(token, str) and is_access_token_valid(token):
        clear_auth_refresh_state()
        return token

    if not settings.auth_refresh_url or state.get('_auth_refresh_failed') is True:
        state['_auth_refresh_pending'] = False
        return None

    request_id = state.get('_auth_refresh_request_id')
    if not isinstance(request_id, str) or not request_id:
        request_id = str(uuid4())
        state['_auth_refresh_request_id'] = request_id

    result = browser_refresh_access_token(
        refresh_url=settings.auth_refresh_url,
        request_id=request_id,
        key='browser_auth_refresh',
    )

    if result is None:
        state['_auth_refresh_pending'] = True
        return None

    state['_auth_refresh_pending'] = False
    state.pop('_auth_refresh_request_id', None)

    if not isinstance(result, dict) or result.get('status') != 'ok':
        state.update(
            {
                '_auth_refresh_failed': True,
                '_auth_refresh_failure': (
                    result
                    if isinstance(result, dict)
                    else {
                        'status': 'error',
                        'kind': 'invalid_component_response',
                    }
                ),
            }
        )
        return None

    access_token = result.get('access_token')

    if not isinstance(access_token, str) or not access_token:
        state.update(
            {
                '_auth_refresh_failed': True,
                '_auth_refresh_failure': {
                    'status': 'error',
                    'kind': 'invalid_component_response',
                },
            }
        )
        return None

    if is_access_token_valid(access_token) is False:
        state.update(
            {
                '_auth_refresh_failed': True,
                '_auth_refresh_failure': {
                    'status': 'error',
                    'kind': 'invalid_access_token',
                },
            }
        )
        return None

    clear_auth_refresh_state()
    state['access_token'] = access_token
    return access_token
