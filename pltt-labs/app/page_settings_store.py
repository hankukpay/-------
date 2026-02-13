from __future__ import annotations

import re
from typing import Any

import streamlit as st

from app.config import settings
from app.db import (
    DatabaseConfigError,
    is_sql_database_configured,
    require_sql_connection,
)


class PageSettingsStoreError(RuntimeError):
    pass


_IDENTIFIER_PART_RE = re.compile(r'^[A-Za-z_][A-Za-z0-9_]*$')
_DEFAULT_DATABASE_KEY = 'page_settings_db'


def _safe_table_identifier(name: str) -> str:
    """
    Return a safe, schema-qualified identifier for use in SQL strings.

    Only allows names like `table` or `schema.table` (alnum/underscore parts).
    """
    name = name.strip()
    if not name:
        raise PageSettingsStoreError('`PAGE_SETTINGS_TABLE`이 비어 있습니다.')

    parts = name.split('.')
    if not all(_IDENTIFIER_PART_RE.fullmatch(p) for p in parts):
        raise PageSettingsStoreError(
            "잘못된 `PAGE_SETTINGS_TABLE` 값입니다. "
            "`table` 또는 `schema.table` 형식(영문/숫자/_)을 사용해 주세요."
        )
    return '.'.join(parts)


def _table_name() -> str:
    return _safe_table_identifier(settings.page_settings_table)


def db_configured(database_key: str = _DEFAULT_DATABASE_KEY) -> bool:
    return is_sql_database_configured(database_key)


def _connection(database_key: str = _DEFAULT_DATABASE_KEY) -> Any:
    try:
        return require_sql_connection(database_key)
    except DatabaseConfigError as exc:
        raise PageSettingsStoreError(str(exc)) from exc


def _ensure_schema(conn: Any, table: str) -> None:
    try:
        from sqlalchemy import text

        with conn.session as session:
            session.execute(
                text(
                    f"""
                CREATE TABLE IF NOT EXISTS {table} (
                    hospital_id TEXT NOT NULL,
                    page_key TEXT NOT NULL,
                    enabled BOOLEAN NOT NULL DEFAULT TRUE,
                    updated_by TEXT,
                    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                    PRIMARY KEY (hospital_id, page_key)
                )
                """.strip()
                )
            )
            session.commit()
    except Exception as exc:  # pragma: no cover
        raise PageSettingsStoreError('페이지 설정 스키마 초기화에 실패했습니다.') from exc


@st.cache_data(ttl=30)
def get_hospital_page_settings(
    hospital_id: str,
    database_key: str = _DEFAULT_DATABASE_KEY,
) -> dict[str, bool]:
    if db_configured(database_key) is False:
        return {}

    hospital_id = str(hospital_id or '').strip()
    if not hospital_id:
        return {}

    table = _table_name()
    conn = _connection(database_key)
    _ensure_schema(conn, table)

    try:
        from sqlalchemy import text

        with conn.session as session:
            rows = session.execute(
                text(
                    f"SELECT page_key, enabled FROM {table} WHERE hospital_id = :hospital_id"
                ),
                {'hospital_id': hospital_id},
            ).all()
    except Exception as exc:  # pragma: no cover
        raise PageSettingsStoreError('PostgreSQL에서 페이지 설정을 불러오지 못했습니다.') from exc

    result: dict[str, bool] = {}
    for page_key, enabled in rows:
        if not page_key:
            continue
        result[str(page_key)] = bool(enabled)
    return result


def upsert_hospital_page_settings(
    *,
    hospital_id: str,
    page_settings: dict[str, bool],
    updated_by: str | None,
    database_key: str = _DEFAULT_DATABASE_KEY,
) -> None:
    hospital_id = str(hospital_id or '').strip()
    if not hospital_id:
        raise PageSettingsStoreError('병원 정보가 필요합니다.')

    rows = []
    for page_key, enabled in page_settings.items():
        key = str(page_key or '').strip()
        if not key:
            continue
        rows.append(
            {
                'hospital_id': hospital_id,
                'page_key': key,
                'enabled': bool(enabled),
                'updated_by': updated_by,
            }
        )

    if not rows:
        return

    table = _table_name()
    conn = _connection(database_key)
    _ensure_schema(conn, table)
    try:
        from sqlalchemy import text

        with conn.session as session:
            session.execute(
                text(
                    f"""
                INSERT INTO {table} (hospital_id, page_key, enabled, updated_by)
                VALUES (:hospital_id, :page_key, :enabled, :updated_by)
                ON CONFLICT (hospital_id, page_key)
                DO UPDATE SET
                    enabled = EXCLUDED.enabled,
                    updated_by = EXCLUDED.updated_by,
                    updated_at = NOW()
                """.strip(),
                ),
                rows,
            )
            session.commit()
    except Exception as exc:  # pragma: no cover
        raise PageSettingsStoreError('PostgreSQL에 페이지 설정을 저장하지 못했습니다.') from exc
    finally:
        get_hospital_page_settings.clear()
