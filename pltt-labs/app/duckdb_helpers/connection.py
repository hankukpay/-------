from __future__ import annotations

from contextlib import contextmanager
from dataclasses import dataclass
from pathlib import Path
from threading import RLock
from typing import TYPE_CHECKING, Final, Iterator

import streamlit as st

from app.config import settings
from app.duckdb_helpers.errors import DuckDbServiceError


DEFAULT_DUCKDB_PATH: Final[str] = 'dbt_pipe.duckdb'

if TYPE_CHECKING:  # pragma: no cover
    import duckdb


@dataclass(slots=True)
class DuckDbConnectionState:
    db_mtime_ns: int
    connection: "duckdb.DuckDBPyConnection"
    lock: RLock


def resolve_duckdb_path() -> Path:
    configured = str(getattr(settings, 'duckdb_path', '') or '').strip() or DEFAULT_DUCKDB_PATH
    path = Path(configured)
    if path.is_absolute():
        return path
    project_root = Path(__file__).resolve().parents[2]
    return project_root / path


def duckdb_file_signature() -> tuple[str, int]:
    path = resolve_duckdb_path()
    try:
        stat = path.stat()
    except FileNotFoundError as exc:
        raise DuckDbServiceError(f'DuckDB 파일을 찾을 수 없습니다: {path}') from exc
    file_signature = int(stat.st_mtime_ns) ^ int(stat.st_ctime_ns) ^ int(stat.st_size) ^ int(stat.st_ino)
    return str(path), file_signature


@st.cache_resource
def _duckdb_connection_state(db_path: str) -> DuckDbConnectionState:  # pragma: no cover
    import duckdb

    try:
        stat = Path(db_path).stat()
    except FileNotFoundError as exc:
        raise DuckDbServiceError(f'DuckDB 파일을 찾을 수 없습니다: {db_path}') from exc

    db_mtime_ns = int(stat.st_mtime_ns) ^ int(stat.st_ctime_ns) ^ int(stat.st_size) ^ int(stat.st_ino)

    return DuckDbConnectionState(
        db_mtime_ns=db_mtime_ns,
        connection=duckdb.connect(db_path, read_only=True),
        lock=RLock(),
    )


def _reopen_duckdb_connection(state: DuckDbConnectionState, *, db_path: str, db_mtime_ns: int) -> None:
    import duckdb

    try:
        state.connection.close()
    except Exception:
        pass

    state.connection = duckdb.connect(db_path, read_only=True)
    state.db_mtime_ns = int(db_mtime_ns)


@contextmanager
def duckdb_session(*, db_path: str, db_mtime_ns: int) -> Iterator["duckdb.DuckDBPyConnection"]:
    """
    Yield a DuckDB connection while holding a per-path lock.

    DuckDB keeps a per-process database instance cache keyed by the DB path.
    If the DB file is atomically replaced (e.g. `mv new.duckdb dbt_pipe.duckdb`)
    while a connection is still open, reconnecting to the same path can keep
    reading the old file handle. We explicitly close the previous connection
    before reconnecting when the file signature changes.
    """
    state = _duckdb_connection_state(db_path)
    with state.lock:
        if int(state.db_mtime_ns) != int(db_mtime_ns):
            _reopen_duckdb_connection(state, db_path=db_path, db_mtime_ns=db_mtime_ns)
        yield state.connection
