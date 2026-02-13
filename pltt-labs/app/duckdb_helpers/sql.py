from __future__ import annotations

from datetime import datetime, timezone

from app.duckdb_helpers.errors import DuckDbServiceError


def sql_string_literal(value: str) -> str:
    return "'" + str(value).replace("'", "''") + "'"


def sql_timestamptz_literal(value: datetime) -> str:
    if not isinstance(value, datetime):
        raise DuckDbServiceError('datetime 값이 필요합니다.')
    if value.tzinfo is None:
        raise DuckDbServiceError('타임존이 포함된 datetime 값이 필요합니다.')
    value_utc = value.astimezone(timezone.utc)
    return f'TIMESTAMPTZ {sql_string_literal(value_utc.isoformat(timespec="seconds"))}'
