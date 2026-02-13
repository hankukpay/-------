from __future__ import annotations

import streamlit as st

from app.config import settings


class DatabaseConfigError(RuntimeError):
    pass


def sqlalchemy_installed() -> bool:
    try:
        import sqlalchemy  # noqa: F401
    except ImportError:
        return False
    return True


def normalize_sqlalchemy_url(url: str) -> str:
    url = str(url or '').strip()
    if not url:
        return ''

    if url.startswith('postgresql+'):
        return url

    if url.startswith('postgres://'):
        return 'postgresql+psycopg://' + url.removeprefix('postgres://')

    if url.startswith('postgresql://'):
        return 'postgresql+psycopg://' + url.removeprefix('postgresql://')

    return url


def _normalize_database_key(database_key: str) -> str:
    key = str(database_key or '').strip().lower()
    if not key:
        raise DatabaseConfigError('데이터베이스 키가 필요합니다.')
    return key


def is_sql_database_configured(database_key: str) -> bool:
    if sqlalchemy_installed() is False:
        return False
    try:
        key = _normalize_database_key(database_key)
    except DatabaseConfigError:
        return False

    config = settings.databases.get(key)
    url = normalize_sqlalchemy_url(str(config.url).strip() if config else '')
    return bool(url)


def require_sql_connection(database_key: str):
    if sqlalchemy_installed() is False:
        raise DatabaseConfigError(
            'SQLAlchemy가 설치되어 있지 않습니다. `sqlalchemy`를 추가해 주세요.'
        )

    key = _normalize_database_key(database_key)
    config = settings.databases.get(key)
    url = normalize_sqlalchemy_url(str(config.url).strip() if config else '')
    if url:
        return st.connection(key, type='sql', url=url)

    raise DatabaseConfigError(
        f"데이터베이스 '{key}'가 구성되지 않았습니다. "
        f"`.streamlit/secrets.toml`을 설정(예: `[databases.{key}]`)하거나 "
        '환경 변수 `DATABASES`(JSON)를 설정해 주세요.'
    )
