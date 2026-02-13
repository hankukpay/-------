from __future__ import annotations

from dataclasses import dataclass
from typing import Any

import requests
import streamlit as st

from app.config import settings


AUTH_CONTEXT_QUERY = """
query Auth {
  auth {
    me {
      account {
        id
        email
        user {
          id
          name
        }
        activeMembership {
          hospital {
            hospitalId
            name
            businessRegNo
          }
          newPermissionV2 {
            statistics {
              insightRead
            }
            chart {
              paperReadWrite
            }
            name
          }
        }
      }
    }
  }
}
""".strip()

PERMISSION_INSIGHT_READ = 'insightRead'
PERMISSION_PAPER_READ_WRITE = 'paperReadWrite'
PERMISSION_OWNER_NAME = '소유자'
ROLE_OWNER = 'OWNER'
ROLE_MEMBER = 'MEMBER'


class GraphQLRequestError(RuntimeError):
    pass


class GraphQLUnauthorizedError(GraphQLRequestError):
    def __init__(self, status_code: int) -> None:
        super().__init__(f'GraphQL 요청 실패(HTTP {status_code}).')
        self.status_code = int(status_code)


class GraphQLResponseError(RuntimeError):
    pass


@dataclass(frozen=True, slots=True)
class HospitalContext:
    hospital_id: str
    hospital_name: str
    role: str | None
    permissions: list[str]


def _graphql_headers(access_token: str) -> dict[str, str]:
    return {
        'Authorization': f'Bearer {access_token}',
        'Content-Type': 'application/json',
    }


def graphql_execute(
    *,
    access_token: str,
    query: str,
    variables: dict[str, Any] | None = None,
) -> dict[str, Any]:
    if not settings.graphql_url:
        raise GraphQLRequestError('`GRAPHQL_URL`이 설정되지 않았습니다.')

    try:
        response = requests.post(
            settings.graphql_url,
            headers=_graphql_headers(access_token),
            json={'query': query, 'variables': variables or {}},
            timeout=settings.request_timeout_seconds,
        )
    except requests.RequestException as exc:
        raise GraphQLRequestError('GraphQL API에 연결할 수 없습니다.') from exc

    if response.status_code >= 400:
        if response.status_code in (401, 403):
            raise GraphQLUnauthorizedError(response.status_code)
        raise GraphQLRequestError(
            f'GraphQL 요청 실패(HTTP {response.status_code}).'
        )

    try:
        payload = response.json()
    except ValueError as exc:
        raise GraphQLResponseError('GraphQL 응답이 올바른 JSON이 아닙니다.') from exc

    if not isinstance(payload, dict):
        raise GraphQLResponseError('GraphQL 응답 형식이 예상과 다릅니다.')

    errors = payload.get('errors')
    if isinstance(errors, list) and errors:
        message = errors[0].get('message') if isinstance(errors[0], dict) else str(errors)
        raise GraphQLResponseError(f'GraphQL 오류: {message}')

    data = payload.get('data')
    if not isinstance(data, dict):
        raise GraphQLResponseError('GraphQL 응답에 `data`가 없습니다.')

    return data


def fetch_user_context(access_token: str) -> dict[str, Any]:
    data = graphql_execute(access_token=access_token, query=AUTH_CONTEXT_QUERY)

    auth = data.get('auth')
    if not isinstance(auth, dict):
        raise GraphQLResponseError('인증 컨텍스트(auth)가 반환되지 않았습니다.')

    me = auth.get('me')
    if not isinstance(me, dict):
        raise GraphQLResponseError('인증 컨텍스트(me)가 반환되지 않았습니다.')

    account = me.get('account')
    if not isinstance(account, dict):
        raise GraphQLResponseError('인증 컨텍스트(account)가 반환되지 않았습니다.')

    return account


def hospital_contexts() -> list[HospitalContext]:
    hospitals = st.session_state.get('hospitals')
    if not isinstance(hospitals, list):
        return []

    contexts: list[HospitalContext] = []
    for item in hospitals:
        if not isinstance(item, dict):
            continue
        hospital_id = str(item.get('hospitalId', '')).strip()
        hospital_name = str(item.get('hospitalName', '')).strip()
        if not hospital_id or not hospital_name:
            continue

        permissions_raw = item.get('permissions') or []
        permissions = (
            [str(p) for p in permissions_raw if isinstance(p, (str, int, float))]
            if isinstance(permissions_raw, list)
            else []
        )
        role = item.get('role')
        contexts.append(
            HospitalContext(
                hospital_id=hospital_id,
                hospital_name=hospital_name,
                role=str(role) if role else None,
                permissions=permissions,
            )
        )

    return contexts


def set_current_hospital_context(hospital_id: str | None) -> None:
    contexts = hospital_contexts()
    by_id = {c.hospital_id: c for c in contexts}
    selected = by_id.get(str(hospital_id)) if hospital_id else None
    if not selected and contexts:
        selected = next(
            (ctx for ctx in contexts if PERMISSION_INSIGHT_READ in ctx.permissions),
            contexts[0],
        )

    st.session_state['current_hospital'] = selected.hospital_id if selected else None
    st.session_state['user_permissions'] = selected.permissions if selected else []
    st.session_state['current_role'] = selected.role if selected else None


def sync_current_hospital_context() -> None:
    """
    Refresh derived fields (permissions/role) for the currently selected hospital.

    NOTE: Do not write to `st.session_state['current_hospital']` here because that
    key is controlled by the sidebar selectbox widget in `app/main.py`.
    """
    contexts = hospital_contexts()
    by_id = {c.hospital_id: c for c in contexts}

    selected_hospital_id = st.session_state.get('current_hospital')
    selected = by_id.get(str(selected_hospital_id)) if selected_hospital_id else None

    st.session_state['user_permissions'] = selected.permissions if selected else []
    st.session_state['current_role'] = selected.role if selected else None


def ensure_user_context_loaded(*, access_token: str) -> None:
    if st.session_state.get('_user_context_loaded') is True:
        sync_current_hospital_context()
        return

    account = fetch_user_context(access_token)
    user = account.get('user') if isinstance(account.get('user'), dict) else {}
    st.session_state['user'] = {
        'id': account.get('id'),
        'email': account.get('email'),
        'name': user.get('name'),
        'user_id': user.get('id'),
    }

    memberships = account.get('activeMembership') or []
    normalized_hospitals: list[dict[str, Any]] = []
    if isinstance(memberships, list):
        for membership in memberships:
            if not isinstance(membership, dict):
                continue

            hospital = membership.get('hospital')
            if not isinstance(hospital, dict):
                continue

            hospital_id = str(hospital.get('hospitalId', '')).strip()
            hospital_name = str(hospital.get('name', '')).strip()
            business_reg_no = str(hospital.get('businessRegNo', '')).strip() or None
            if not hospital_id or not hospital_name:
                continue

            new_permission = membership.get('newPermissionV2')
            statistics = (
                new_permission.get('statistics') if isinstance(new_permission, dict) else None
            )
            chart = new_permission.get('chart') if isinstance(new_permission, dict) else None
            insight_read = (
                statistics.get('insightRead') is True if isinstance(statistics, dict) else False
            )
            paper_read_write = (
                chart.get('paperReadWrite') is True if isinstance(chart, dict) else False
            )
            permissions: list[str] = []
            if insight_read:
                permissions.append(PERMISSION_INSIGHT_READ)
            if paper_read_write:
                permissions.append(PERMISSION_PAPER_READ_WRITE)

            role = ROLE_MEMBER
            if isinstance(new_permission, dict):
                permission_name = new_permission.get('name')
                if (
                    isinstance(permission_name, str)
                    and permission_name.strip() == PERMISSION_OWNER_NAME
                ):
                    role = ROLE_OWNER

            normalized_hospitals.append(
                {
                    'hospitalId': hospital_id,
                    'hospitalName': hospital_name,
                    'businessRegNo': business_reg_no,
                    'permissions': permissions,
                    'role': role,
                    'insightRead': insight_read,
                    'paperReadWrite': paper_read_write,
                }
            )

    st.session_state['hospitals'] = normalized_hospitals
    st.session_state['_user_context_loaded'] = True
    set_current_hospital_context(st.session_state.get('current_hospital'))
