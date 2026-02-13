from __future__ import annotations

from typing import Any

import streamlit as st


_BROWSER_AUTH_REFRESH_JS = r"""
let lastRequestId = null
let inFlight = false

function parseAccessToken(payload) {
  if (!payload || typeof payload !== 'object') {
    return null
  }

  if (payload.accessToken) return payload.accessToken
  if (payload.access_token) return payload.access_token
  if (payload.token) return payload.token

  const data = payload.data
  if (data && typeof data === 'object') {
    if (data.accessToken) return data.accessToken
    if (data.access_token) return data.access_token
  }

  return null
}

async function refresh(refreshUrl, requestId, setTriggerValue) {
  try {
    const response = await fetch(refreshUrl, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-store',
        Pragma: 'no-cache',
      },
    })

    if (!response.ok) {
      setTriggerValue('refresh_result', {
        status: 'error',
        kind: 'http',
        httpStatus: response.status,
        request_id: requestId,
      })
      return
    }

    const payload = await response.json()
    const token = parseAccessToken(payload)
    if (!token) {
      setTriggerValue('refresh_result', {
        status: 'error',
        kind: 'missing_token',
        request_id: requestId,
      })
      return
    }

    setTriggerValue('refresh_result', {
      status: 'ok',
      access_token: String(token),
      request_id: requestId,
    })
  } catch {
    setTriggerValue('refresh_result', {
      status: 'error',
      kind: 'exception',
      request_id: requestId,
    })
  }
}

export default function (component) {
  const { data, setTriggerValue } = component
  const refreshUrl = data?.refresh_url
  const requestId = data?.request_id

  if (!requestId || typeof requestId !== 'string') {
    setTriggerValue('refresh_result', { status: 'error', kind: 'missing_request_id' })
    return
  }

  if (!refreshUrl || typeof refreshUrl !== 'string') {
    setTriggerValue('refresh_result', {
      status: 'error',
      kind: 'missing_refresh_url',
      request_id: requestId,
    })
    return
  }

  if (inFlight || requestId === lastRequestId) {
    return
  }

  lastRequestId = requestId
  inFlight = true
  refresh(refreshUrl, requestId, setTriggerValue).finally(() => {
    inFlight = false
  })
}
"""


_browser_auth_refresh = st.components.v2.component(
    'browser_auth_refresh',
    js=_BROWSER_AUTH_REFRESH_JS,
)


def browser_refresh_access_token(
    *,
    refresh_url: str,
    request_id: str,
    key: str,
) -> dict[str, Any] | None:
    result = _browser_auth_refresh(
        key=key,
        data={'refresh_url': refresh_url, 'request_id': request_id},
        on_refresh_result_change=lambda: None,
    )

    refresh_result = result.get('refresh_result') if result else None
    if isinstance(refresh_result, dict):
        return refresh_result
    return None
