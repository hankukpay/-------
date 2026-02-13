from __future__ import annotations

from zoneinfo import ZoneInfo


KST = ZoneInfo('Asia/Seoul')

DEFAULT_EXPORT_TTL_SECONDS = 60 * 60 * 24
DEFAULT_LARGE_EXPORT_THRESHOLD = 200_000

# Excel supports 1,048,576 rows total; we reserve 1 row for header.
EXCEL_MAX_DATA_ROWS = 1_048_575

