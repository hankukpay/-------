from __future__ import annotations

from typing import TYPE_CHECKING

from app.duckdb_helpers.executor import query_df, query_row_count
from app.exporting.models import ExportDataset, ExportRequest

if TYPE_CHECKING:
    import pandas as pd


def get_row_count(*, dataset: ExportDataset, req: ExportRequest, db_path: str, db_mtime_ns: int) -> int:
    query = dataset.build_count_query(req)
    return query_row_count(
        db_path=db_path,
        db_mtime_ns=db_mtime_ns,
        query=query,
        tenant_cache_key=req.hospital_id,
    )


def get_preview_df(
    *,
    dataset: ExportDataset,
    req: ExportRequest,
    db_path: str,
    db_mtime_ns: int,
    limit: int,
) -> "pd.DataFrame":
    query = dataset.build_preview_query(req, limit=limit)
    return query_df(
        db_path=db_path,
        db_mtime_ns=db_mtime_ns,
        query=query,
        tenant_cache_key=req.hospital_id,
    )

