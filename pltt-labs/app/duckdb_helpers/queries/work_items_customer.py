from __future__ import annotations

from datetime import datetime, timezone
from typing import Final

from app.duckdb_helpers.errors import DuckDbServiceError
from app.duckdb_helpers.sql import sql_string_literal, sql_timestamptz_literal
from app.exporting.models import ExportRequest


CUSTOMER_BASE_VIEW: Final[str] = 'dbt_dev_mart.vw_palette__work_items_customer_base'


def build_work_items_customer_query(
    *,
    hospital_id: str,
    start_at_utc: datetime,
    end_at_utc: datetime,
    preview_limit: int | None,
) -> str:
    hospital_id = str(hospital_id or '').strip()
    if not hospital_id:
        raise DuckDbServiceError('병원을 선택해 주세요.')

    start_ts = sql_timestamptz_literal(start_at_utc)
    end_ts = sql_timestamptz_literal(end_at_utc)

    if start_at_utc.astimezone(timezone.utc) >= end_at_utc.astimezone(timezone.utc):
        raise DuckDbServiceError('시작시간은 종료시간보다 늦을 수 없습니다.')

    limit_clause = ''
    if preview_limit is not None:
        limit = max(1, int(preview_limit))
        limit_clause = f'\n    order by treatment_at desc\n    limit {limit}\n'

    return (
        f"""
with base as (
    select
        timezone('Asia/Seoul', treatment_at) as "진료시간",
        *
    from {CUSTOMER_BASE_VIEW}
    where hospital_id = {sql_string_literal(hospital_id)}
      and treatment_at >= {start_ts}
      and treatment_at < {end_ts}
),
scoped as (
    select * from base{limit_clause}
),

unpivoted_data as (
    select
        work_item_sk,
        '직군_' || unnest(map_keys(member_names_by_job_group)) as col_name,
        unnest(map_values(member_names_by_job_group)) as col_value
    from scoped

    union all

    select
        work_item_sk,
        '접수태그_' || unnest(map_keys(encounter_tag_fulls_by_top_level)),
        unnest(map_values(encounter_tag_fulls_by_top_level))
    from scoped

    union all

    select
        work_item_sk,
        '환자태그_' || unnest(map_keys(patient_tag_fulls_by_top_level)),
        unnest(map_values(patient_tag_fulls_by_top_level))
    from scoped
),

pivoted as (
    pivot unpivoted_data
    on col_name
    using first(col_value)
    group by work_item_sk
)

select
    b.* exclude (
        work_item_sk,
        member_names_by_job_group,
        encounter_tag_fulls_by_top_level,
        patient_tag_fulls_by_top_level,
        hospital_id,
        treatment_at
    ),
    p.* exclude (work_item_sk)
from scoped b
left join pivoted p using (work_item_sk)
order by treatment_at desc
""".strip()
    )


def build_work_items_customer_count_query(
    *,
    hospital_id: str,
    start_at_utc: datetime,
    end_at_utc: datetime,
) -> str:
    hospital_id = str(hospital_id or '').strip()
    if not hospital_id:
        raise DuckDbServiceError('병원을 선택해 주세요.')

    start_ts = sql_timestamptz_literal(start_at_utc)
    end_ts = sql_timestamptz_literal(end_at_utc)

    if start_at_utc.astimezone(timezone.utc) >= end_at_utc.astimezone(timezone.utc):
        raise DuckDbServiceError('시작시간은 종료시간보다 늦을 수 없습니다.')

    return (
        f"""
with base as (
    select 1
    from {CUSTOMER_BASE_VIEW}
    where hospital_id = {sql_string_literal(hospital_id)}
      and treatment_at >= {start_ts}
      and treatment_at < {end_ts}
)
select count(*) as row_count from base
""".strip()
    )


class WorkItemsCustomerExportDataset:
    key = 'work_items_customer'
    excel_sheet_name = 'Data'

    def build_count_query(self, req: ExportRequest) -> str:
        return build_work_items_customer_count_query(
            hospital_id=req.hospital_id,
            start_at_utc=req.start_at_utc,
            end_at_utc=req.end_at_utc,
        )

    def build_preview_query(self, req: ExportRequest, limit: int) -> str:
        return build_work_items_customer_query(
            hospital_id=req.hospital_id,
            start_at_utc=req.start_at_utc,
            end_at_utc=req.end_at_utc,
            preview_limit=limit,
        )

    def build_export_query(self, req: ExportRequest) -> str:
        return build_work_items_customer_query(
            hospital_id=req.hospital_id,
            start_at_utc=req.start_at_utc,
            end_at_utc=req.end_at_utc,
            preview_limit=None,
        )

    def filename_prefix(self, req: ExportRequest) -> str:
        del req
        return '할일_오더통계'
