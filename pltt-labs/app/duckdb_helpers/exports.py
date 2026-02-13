from __future__ import annotations

import os
import re
import tempfile
import time
from pathlib import Path
from typing import Final
from uuid import uuid4

from app.duckdb_helpers.errors import DuckDbServiceError


_EXPORT_BASE_DIR_NAME: Final[str] = 'pltt_labs_exports'
_SAFE_COMPONENT_RE: Final[re.Pattern[str]] = re.compile(r'[^A-Za-z0-9_-]+')
_SAFE_FILE_ID_RE: Final[re.Pattern[str]] = re.compile(r'^[a-f0-9]{32}$')
_INVALID_FILENAME_CHARS_RE: Final[re.Pattern[str]] = re.compile(r'[<>:"/\\\\|?*\\x00-\\x1F]+')
_MAX_FILENAME_COMPONENT_LENGTH: Final[int] = 80


def _is_relative_to(path: Path, base: Path) -> bool:
    try:
        path.relative_to(base)
    except ValueError:
        return False
    return True


def sanitize_path_component(value: str) -> str:
    raw = str(value or '').strip()
    sanitized = _SAFE_COMPONENT_RE.sub('_', raw).strip('_')
    if not sanitized:
        raise DuckDbServiceError('병원 정보가 올바르지 않습니다.')
    return sanitized


def sanitize_filename_component(value: str, *, fallback: str = 'export') -> str:
    raw = str(value or '').strip()
    if not raw:
        return fallback

    sanitized = _INVALID_FILENAME_CHARS_RE.sub('_', raw)
    sanitized = sanitized.strip(' .')
    if not sanitized:
        return fallback
    return sanitized[:_MAX_FILENAME_COMPONENT_LENGTH]


def export_base_dir() -> Path:
    return Path(tempfile.gettempdir()) / _EXPORT_BASE_DIR_NAME


def ensure_private_dir(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)
    try:
        os.chmod(path, 0o700)
    except OSError:
        pass


def tighten_file_permissions(path: Path) -> None:
    try:
        os.chmod(path, 0o600)
    except OSError:
        pass


def tenant_export_dir(*, hospital_id: str) -> Path:
    tenant_key = sanitize_path_component(hospital_id)
    path = export_base_dir() / tenant_key
    ensure_private_dir(path)
    return path


def new_export_path(*, hospital_id: str, suffix: str = '.csv') -> tuple[str, Path]:
    file_id = uuid4().hex
    tenant_dir = tenant_export_dir(hospital_id=hospital_id)
    return file_id, tenant_dir / f'{file_id}{suffix}'


def resolve_export_path(*, hospital_id: str, file_id: str, suffix: str = '.csv') -> Path:
    file_id = str(file_id or '').strip().lower()
    if not _SAFE_FILE_ID_RE.fullmatch(file_id):
        raise DuckDbServiceError('내보내기 파일 식별자가 올바르지 않습니다.')

    tenant_dir = tenant_export_dir(hospital_id=hospital_id).resolve()
    path = (tenant_dir / f'{file_id}{suffix}').resolve()
    if _is_relative_to(path, tenant_dir) is False:
        raise DuckDbServiceError('내보내기 파일 경로가 올바르지 않습니다.')
    return path


def safe_delete_export(*, hospital_id: str, file_id: str, suffix: str = '.csv') -> None:
    try:
        path = resolve_export_path(hospital_id=hospital_id, file_id=file_id, suffix=suffix)
    except DuckDbServiceError:
        return

    try:
        path.unlink(missing_ok=True)
    except OSError:
        pass


def cleanup_old_exports(*, hospital_id: str, max_age_seconds: int) -> None:
    tenant_dir = tenant_export_dir(hospital_id=hospital_id)
    now = time.time()

    try:
        entries = list(tenant_dir.iterdir())
    except OSError:
        return

    for entry in entries:
        try:
            if entry.is_file() is False:
                continue
            if entry.suffix.lower() not in {'.csv', '.xlsx'}:
                continue
            age_seconds = now - entry.stat().st_mtime
            if age_seconds <= max_age_seconds:
                continue
            entry.unlink(missing_ok=True)
        except OSError:
            continue
