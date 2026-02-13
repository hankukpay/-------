from __future__ import annotations

import hashlib
import json
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any

import streamlit as st

from app.duckdb_helpers.errors import DuckDbServiceError
from app.duckdb_helpers.exports import (
    cleanup_old_exports,
    new_export_path,
    resolve_export_path,
    safe_delete_export,
    sanitize_filename_component,
    tighten_file_permissions,
)
from app.exporting.constants import KST
from app.exporting.models import ExportDataset, ExportFormat, ExportRequest, ExportState


def _state_key(dataset_key: str, fmt: ExportFormat) -> str:
    dataset_key = str(dataset_key or '').strip()
    if not dataset_key:
        raise DuckDbServiceError('내보내기 데이터셋 정보가 올바르지 않습니다.')
    return f'obt_export:{dataset_key}:{fmt.value}'


def _canonicalize_value(value: Any) -> Any:
    if value is None or isinstance(value, (str, int, float, bool)):
        return value

    if isinstance(value, datetime):
        if value.tzinfo is None:
            raise DuckDbServiceError('필터 datetime 값에는 타임존이 포함되어야 합니다.')
        return value.astimezone(timezone.utc).isoformat(timespec='seconds')

    if isinstance(value, date):
        return value.isoformat()

    if isinstance(value, dict):
        result: dict[str, Any] = {}
        for key, item in value.items():
            result[str(key)] = _canonicalize_value(item)
        return result

    if isinstance(value, (list, tuple)):
        return [_canonicalize_value(item) for item in value]

    if isinstance(value, set):
        normalized = [_canonicalize_value(item) for item in value]
        return sorted(normalized, key=lambda item: repr(item))

    raise DuckDbServiceError(f'지원하지 않는 필터 타입입니다: {type(value).__name__}')


def make_params_hash(*, dataset_key: str, req: ExportRequest) -> str:
    payload = {
        'dataset_key': str(dataset_key),
        'hospital_id': str(req.hospital_id),
        'start_at_utc': _canonicalize_value(req.start_at_utc),
        'end_at_utc': _canonicalize_value(req.end_at_utc),
        'filters': _canonicalize_value(req.filters or {}),
    }
    serialized = json.dumps(payload, sort_keys=True, separators=(',', ':'), ensure_ascii=False)
    return hashlib.sha256(serialized.encode('utf-8')).hexdigest()


def clear_export_state(*, dataset_key: str, fmt: ExportFormat) -> None:
    key = _state_key(dataset_key, fmt)
    state = ExportState.from_session_state(st.session_state.get(key))
    if state:
        safe_delete_export(
            hospital_id=state.hospital_id,
            file_id=state.file_id,
            suffix=fmt.suffix,
        )
    st.session_state.pop(key, None)


def clear_stale_exports(*, dataset_key: str, params_hash: str) -> None:
    for fmt in (ExportFormat.CSV, ExportFormat.XLSX):
        key = _state_key(dataset_key, fmt)
        state = ExportState.from_session_state(st.session_state.get(key))
        if state and state.params_hash != params_hash:
            clear_export_state(dataset_key=dataset_key, fmt=fmt)


def resolve_cached_export_file(
    *,
    dataset_key: str,
    fmt: ExportFormat,
    hospital_id: str,
    params_hash: str,
) -> tuple[Path, str, int] | None:
    key = _state_key(dataset_key, fmt)
    state = ExportState.from_session_state(st.session_state.get(key))
    if not state:
        return None
    if state.hospital_id != hospital_id:
        return None
    if state.params_hash != params_hash:
        return None

    try:
        path = resolve_export_path(hospital_id=hospital_id, file_id=state.file_id, suffix=fmt.suffix)
    except DuckDbServiceError:
        return None

    if path.exists() is False:
        return None
    return path, state.file_name, state.row_count


def build_download_filename(
    *,
    dataset: ExportDataset,
    req: ExportRequest,
    hospital_name: str,
    fmt: ExportFormat,
    now: datetime | None = None,
) -> str:
    timestamp = (now or datetime.now()).strftime('%Y%m%d-%H%M%S')
    safe_hospital_name = sanitize_filename_component(hospital_name, fallback='병원')

    start_date = req.start_at_utc.astimezone(KST).date()
    # Request end is exclusive; for display/file naming, subtract a day in KST.
    end_date = req.end_at_utc.astimezone(KST).date() - timedelta(days=1)

    prefix = str(dataset.filename_prefix(req) or '').strip() or 'export'
    return f'{prefix}_{safe_hospital_name}_{start_date}_{end_date}_{timestamp}{fmt.suffix}'


def prepare_output_path(*, hospital_id: str, fmt: ExportFormat) -> tuple[str, Path]:
    return new_export_path(hospital_id=hospital_id, suffix=fmt.suffix)


def finalize_export_file(path: Path) -> None:
    tighten_file_permissions(path)


def store_export_state(*, dataset_key: str, fmt: ExportFormat, state: ExportState) -> None:
    key = _state_key(dataset_key, fmt)
    st.session_state[key] = state.to_session_state()


def cleanup_tenant_exports(*, hospital_id: str, max_age_seconds: int) -> None:
    cleanup_old_exports(hospital_id=hospital_id, max_age_seconds=max_age_seconds)
