from __future__ import annotations

import os
from typing import Any

from pydantic import BaseModel, ConfigDict, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

try:
    import streamlit as st
except Exception:  # pragma: no cover
    st = None  # type: ignore[assignment]


def _streamlit_secrets() -> dict[str, Any]:
    if st is None:
        return {}
    try:
        return st.secrets.to_dict()
    except Exception:
        return {}


def _streamlit_secrets_source() -> dict[str, Any]:
    secrets = _streamlit_secrets()
    if not secrets:
        return {}

    env_keys = {key.lower() for key in os.environ}
    data: dict[str, Any] = {}
    for key, value in secrets.items():
        if not isinstance(key, str):
            continue
        if key.lower() in env_keys:
            continue
        data[key.lower()] = value
    return data


def _parse_csv(value: Any) -> tuple[str, ...]:
    if value is None:
        return ()
    if isinstance(value, (list, tuple, set)):
        items = [str(item).strip() for item in value]
        return tuple(item for item in items if item)

    text = str(value).strip()
    if not text:
        return ()
    items = [item.strip() for item in text.split(',')]
    return tuple(item for item in items if item)


class SqlDatabaseConfig(BaseModel):
    model_config = ConfigDict(extra='ignore', frozen=True)

    url: str = ''

    @field_validator('url', mode='before')
    @classmethod
    def _strip_strings(cls, value: Any) -> str:
        return str(value or '').strip()


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        extra='ignore',
        frozen=True,
        env_prefix='',
        case_sensitive=False,
    )

    api_base_url: str = ''
    graphql_url: str = ''
    auth_refresh_url: str = ''
    duckdb_path: str = 'dbt_pipe.duckdb'
    login_url: str | None = None
    request_timeout_seconds: float = 10.0
    page_settings_table: str = 'hospital_page_settings'
    super_admin_emails: tuple[str, ...] = ()
    databases: dict[str, SqlDatabaseConfig] = {}

    @classmethod
    def settings_customise_sources(
        cls,
        settings_cls: type[BaseSettings],
        init_settings: Any,
        env_settings: Any,
        dotenv_settings: Any,
        file_secret_settings: Any,
    ) -> tuple[Any, ...]:
        return (
            init_settings,
            env_settings,
            _streamlit_secrets_source,
            dotenv_settings,
            file_secret_settings,
        )

    @field_validator(
        'api_base_url',
        'graphql_url',
        'auth_refresh_url',
        'duckdb_path',
        mode='before',
    )
    @classmethod
    def _strip_strings(cls, value: Any) -> str:
        return str(value or '').strip()

    @field_validator('databases', mode='before')
    @classmethod
    def _normalize_databases(cls, value: Any) -> Any:
        if value is None:
            return {}

        if hasattr(value, 'items') and not isinstance(value, dict):
            value = dict(value)

        if not isinstance(value, dict):
            return {}

        result: dict[str, Any] = {}
        for key, config in value.items():
            if not isinstance(key, str):
                continue
            normalized_key = key.strip().lower()
            if not normalized_key:
                continue
            result[normalized_key] = config
        return result

    @field_validator('api_base_url')
    @classmethod
    def _normalize_api_base_url(cls, value: str) -> str:
        return value.rstrip('/')

    @field_validator('login_url', mode='before')
    @classmethod
    def _normalize_login_url(cls, value: Any) -> str | None:
        if value is None:
            return None
        text = str(value).strip()
        return text or None

    @field_validator('page_settings_table', mode='before')
    @classmethod
    def _normalize_page_settings_table(cls, value: Any) -> str:
        text = str(value or '').strip()
        return text or 'hospital_page_settings'

    @field_validator('super_admin_emails', mode='before')
    @classmethod
    def _parse_super_admin_allowlist(cls, value: Any) -> tuple[str, ...]:
        return _parse_csv(value)


    @model_validator(mode='after')
    def _apply_derived_defaults(self) -> Settings:
        if not self.api_base_url:
            return self

        if not self.graphql_url:
            object.__setattr__(self, 'graphql_url', f'{self.api_base_url}/graphql')
        if not self.auth_refresh_url:
            object.__setattr__(
                self, 'auth_refresh_url', f'{self.api_base_url}/api/v1/auth/refresh'
            )
        if self.login_url is None:
            object.__setattr__(self, 'login_url', f'{self.api_base_url}/login')

        return self


settings = Settings()
