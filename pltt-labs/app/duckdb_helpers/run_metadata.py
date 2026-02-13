from __future__ import annotations

from datetime import datetime

import streamlit as st

from app.duckdb_helpers.connection import duckdb_session


@st.cache_data(ttl=60)
def get_last_successful_dbt_run_started_at(*, db_path: str, db_mtime_ns: int) -> datetime | None:
    with duckdb_session(db_path=db_path, db_mtime_ns=db_mtime_ns) as con:
        try:
            row = con.execute(
                """
                select run_started_at
                from meta.dbt_run_log
                where status = 'success'
                order by run_started_at desc
                limit 1
                """.strip()
            ).fetchone()
        except Exception:
            return None

    if not row:
        return None

    value = row[0]
    if value is None:
        return None
    if isinstance(value, datetime):
        return value

    try:
        return datetime.fromisoformat(str(value))
    except (TypeError, ValueError):
        return None
