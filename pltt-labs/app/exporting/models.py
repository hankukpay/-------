from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from typing import Any, Protocol


class ExportFormat(str, Enum):
    CSV = 'csv'
    XLSX = 'xlsx'

    @property
    def label(self) -> str:
        return self.value.upper()

    @property
    def suffix(self) -> str:
        if self is ExportFormat.CSV:
            return '.csv'
        if self is ExportFormat.XLSX:
            return '.xlsx'
        raise ValueError(f'Unsupported export format: {self}')

    @property
    def mime(self) -> str:
        if self is ExportFormat.CSV:
            return 'text/csv'
        if self is ExportFormat.XLSX:
            return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        raise ValueError(f'Unsupported export format: {self}')


@dataclass(frozen=True, slots=True)
class ExportRequest:
    hospital_id: str
    start_at_utc: datetime
    end_at_utc: datetime
    filters: dict[str, Any] = field(default_factory=dict)


@dataclass(frozen=True, slots=True)
class ExportState:
    hospital_id: str
    file_id: str
    file_name: str
    params_hash: str
    row_count: int

    @classmethod
    def from_session_state(cls, value: Any) -> "ExportState | None":
        if not isinstance(value, dict):
            return None

        hospital_id = value.get('hospital_id')
        file_id = value.get('file_id')
        file_name = value.get('file_name')
        params_hash = value.get('params_hash')
        row_count = value.get('row_count')

        if not isinstance(hospital_id, str):
            return None
        if not isinstance(file_id, str):
            return None
        if not isinstance(file_name, str):
            return None
        if not isinstance(params_hash, str):
            return None

        try:
            row_count_int = int(row_count or 0)
        except (TypeError, ValueError):
            row_count_int = 0

        return cls(
            hospital_id=hospital_id,
            file_id=file_id,
            file_name=file_name,
            params_hash=params_hash,
            row_count=max(0, row_count_int),
        )

    def to_session_state(self) -> dict[str, Any]:
        return {
            'hospital_id': self.hospital_id,
            'file_id': self.file_id,
            'file_name': self.file_name,
            'params_hash': self.params_hash,
            'row_count': int(self.row_count),
        }


class ExportDataset(Protocol):
    key: str
    excel_sheet_name: str

    def build_count_query(self, req: ExportRequest) -> str: ...

    def build_preview_query(self, req: ExportRequest, limit: int) -> str: ...

    def build_export_query(self, req: ExportRequest) -> str: ...

    def filename_prefix(self, req: ExportRequest) -> str: ...

