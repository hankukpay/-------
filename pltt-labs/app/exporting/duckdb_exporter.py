from __future__ import annotations

import streamlit as st

from app.duckdb_helpers.connection import duckdb_session
from app.duckdb_helpers.executor import copy_query_to_csv, copy_query_to_xlsx
from app.exporting.models import ExportFormat


@st.cache_data(ttl=60)
def can_load_excel_extension(*, db_path: str, db_mtime_ns: int) -> bool:
    with duckdb_session(db_path=db_path, db_mtime_ns=db_mtime_ns) as con:
        try:
            con.execute('LOAD excel')
        except Exception:
            return False
    return True


def export_query(
    *,
    db_path: str,
    db_mtime_ns: int,
    query: str,
    output_path,
    fmt: ExportFormat,
    sheet_name: str = 'Data',
) -> None:
    with duckdb_session(db_path=db_path, db_mtime_ns=db_mtime_ns) as con:
        if fmt is ExportFormat.CSV:
            copy_query_to_csv(con=con, query=query, output_path=output_path)
        elif fmt is ExportFormat.XLSX:
            copy_query_to_xlsx(con=con, query=query, output_path=output_path, sheet_name=sheet_name)
        else:
            raise ValueError(f'Unsupported export format: {fmt}')

