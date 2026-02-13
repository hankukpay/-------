from __future__ import annotations

import os
import re
import shutil
from pathlib import Path
from typing import TYPE_CHECKING

import streamlit as st

from app.duckdb_helpers.connection import duckdb_session
from app.duckdb_helpers.errors import DuckDbServiceError
from app.duckdb_helpers.sql import sql_string_literal

if TYPE_CHECKING:
    import pandas as pd


_UTF8_BOM = b'\xef\xbb\xbf'
_INVALID_XLSX_TEXT_RE = re.compile(r'[\x00-\x08\x0B\x0C\x0E-\x1F]')
_INVALID_XLSX_TEXT_PATTERN_SQL = r'[\x00-\x08\x0B\x0C\x0E-\x1F]'
_EXCEL_SAFE_TYPES = {
    'BIGINT',
    'BOOLEAN',
    'DATE',
    'DOUBLE',
    'FLOAT',
    'HUGEINT',
    'INTEGER',
    'INTERVAL',
    'REAL',
    'SMALLINT',
    'TIME',
    'TINYINT',
    'UBIGINT',
    'UHUGEINT',
    'UINTEGER',
    'USMALLINT',
    'UTINYINT',
}


def _prepend_utf8_bom(path: Path) -> None:
    with open(path, 'rb') as source:
        prefix = source.read(len(_UTF8_BOM))
        if prefix == _UTF8_BOM:
            return

        temp_path = path.with_suffix(path.suffix + '.tmp')
        with open(temp_path, 'wb') as target:
            target.write(_UTF8_BOM)
            target.write(prefix)
            shutil.copyfileobj(source, target)

    os.replace(temp_path, path)


@st.cache_data(ttl=60)
def query_row_count(*, db_path: str, db_mtime_ns: int, query: str, tenant_cache_key: str) -> int:
    del tenant_cache_key
    with duckdb_session(db_path=db_path, db_mtime_ns=db_mtime_ns) as con:
        result = con.execute(query).fetchone()
    count = int(result[0]) if result else 0
    return max(0, count)


@st.cache_data(ttl=60)
def query_df(*, db_path: str, db_mtime_ns: int, query: str, tenant_cache_key: str) -> "pd.DataFrame":
    del tenant_cache_key
    with duckdb_session(db_path=db_path, db_mtime_ns=db_mtime_ns) as con:
        return con.execute(query).fetchdf()


def copy_query_to_csv(*, con, query: str, output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    copy_sql = (
        f"COPY ({query}) TO {sql_string_literal(str(output_path))} "
        "(HEADER 1, DELIMITER ',', QUOTE '\"', ESCAPE '\"', new_line '\\r\\n')"
    )
    con.execute(copy_sql)
    _prepend_utf8_bom(output_path)


def _ensure_excel_extension(*, con) -> None:
    try:
        con.execute('LOAD excel')
    except Exception as exc:
        raise DuckDbServiceError(
            'Excel(.xlsx) 내보내기 기능을 사용할 수 없습니다. '
            'DuckDB "excel" extension이 사전 설치되어 있어야 합니다. '
            '운영 환경에서 `LOAD excel`이 가능하도록 배포 단계에서 extension을 설치해 주세요.'
        ) from exc


def _quote_identifier(value: str) -> str:
    return '"' + str(value).replace('"', '""') + '"'


def _sanitize_xlsx_header(value: str, *, fallback: str) -> str:
    text = _INVALID_XLSX_TEXT_RE.sub('', str(value or ''))
    text = text.strip()
    return text or fallback


def _sanitize_query_for_xlsx(*, con, query: str) -> str:
    try:
        described = con.execute(f'DESCRIBE ({query})').fetchall()
    except Exception:
        return query

    seen: dict[str, int] = {}
    select_exprs: list[str] = []
    pattern_literal = sql_string_literal(_INVALID_XLSX_TEXT_PATTERN_SQL)

    for index, (raw_name, raw_type, *_rest) in enumerate(described, start=1):
        column_name = str(raw_name)
        column_type = str(raw_type or '').upper()
        column_type_base = column_type.split('(')[0].strip()
        column_ref = f'q.{_quote_identifier(column_name)}'

        alias_base = _sanitize_xlsx_header(column_name, fallback=f'column_{index}')
        alias_count = seen.get(alias_base, 0) + 1
        seen[alias_base] = alias_count
        alias_name = alias_base if alias_count == 1 else f'{alias_base}_{alias_count}'
        alias_identifier = _quote_identifier(alias_name)

        if (
            column_type_base not in _EXCEL_SAFE_TYPES
            and column_type_base.startswith('DECIMAL') is False
            and column_type_base.startswith('TIMESTAMP') is False
        ):
            expr = (
                f"regexp_replace(CAST({column_ref} AS VARCHAR), {pattern_literal}, '', 'g') "
                f'AS {alias_identifier}'
            )
        else:
            expr = f'{column_ref} AS {alias_identifier}'
        select_exprs.append(expr)

    return 'select\n    ' + ',\n    '.join(select_exprs) + f'\nfrom ({query}) as q'


def copy_query_to_xlsx(*, con, query: str, output_path: Path, sheet_name: str = 'Data') -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    _ensure_excel_extension(con=con)
    query = _sanitize_query_for_xlsx(con=con, query=query)
    copy_sql = (
        f"COPY ({query}) TO {sql_string_literal(str(output_path))} "
        f"(FORMAT XLSX, HEADER TRUE, SHEET {sql_string_literal(sheet_name)})"
    )
    con.execute(copy_sql)
