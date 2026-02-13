from __future__ import annotations

from datetime import datetime

import streamlit as st

from app.duckdb_helpers.errors import DuckDbServiceError
from app.exporting.constants import EXCEL_MAX_DATA_ROWS
from app.exporting.duckdb_queries import get_preview_df
from app.exporting.duckdb_exporter import can_load_excel_extension, export_query
from app.exporting.manager import (
    build_download_filename,
    cleanup_tenant_exports,
    clear_export_state,
    finalize_export_file,
    prepare_output_path,
    resolve_cached_export_file,
    store_export_state,
)
from app.exporting.models import ExportDataset, ExportFormat, ExportRequest, ExportState


def render_export_actions(
    *,
    dataset: ExportDataset,
    req: ExportRequest,
    hospital_name: str,
    params_hash: str,
    db_path: str,
    db_mtime_ns: int,
    row_count: int,
    ttl_seconds: int,
    large_export_threshold: int,
) -> bool:
    dataset_key = dataset.key
    now = datetime.now()
    st.metric('예상 행수', f'{row_count:,}')
    run_preview = st.button(
        '미리보기 조회',
        type='primary',
        use_container_width=True,
        key=f'obt_export:{dataset_key}:preview',
    )

    confirm_large_export = True
    if row_count > large_export_threshold:
        st.warning('예상 시간이 오래 걸릴 수 있습니다 (대용량 내보내기).')
        confirm_large_export = st.checkbox(
            f'대용량 파일 생성(>{large_export_threshold:,}행)을 확인했습니다.',
            key=f'obt_export:{dataset_key}:confirm_large',
        )

    if row_count <= 0:
        st.info('조회 결과가 없습니다.')

    xlsx_available = can_load_excel_extension(db_path=db_path, db_mtime_ns=db_mtime_ns)
    if xlsx_available is False:
        st.warning('XLSX 다운로드를 사용하려면 서버에 DuckDB excel extension 사전 설치가 필요합니다.')
    if row_count > EXCEL_MAX_DATA_ROWS:
        st.warning(
            f'Excel(.xlsx)은 최대 {EXCEL_MAX_DATA_ROWS:,}행(헤더 제외)까지 지원합니다. '
            'CSV로 다운로드해 주세요.'
        )

    generate_csv_disabled = row_count <= 0 or confirm_large_export is False
    generate_xlsx_disabled = (
        row_count <= 0
        or confirm_large_export is False
        or row_count > EXCEL_MAX_DATA_ROWS
        or xlsx_available is False
    )

    generate_csv = st.button(
        'CSV 생성',
        type='secondary',
        disabled=generate_csv_disabled,
        use_container_width=True,
        key=f'obt_export:{dataset_key}:generate_csv',
    )
    generate_xlsx = st.button(
        'XLSX 생성',
        type='secondary',
        disabled=generate_xlsx_disabled,
        use_container_width=True,
        key=f'obt_export:{dataset_key}:generate_xlsx',
    )

    if generate_csv:
        _generate_export_file(
            dataset=dataset,
            req=req,
            hospital_name=hospital_name,
            params_hash=params_hash,
            db_path=db_path,
            db_mtime_ns=db_mtime_ns,
            row_count=row_count,
            ttl_seconds=ttl_seconds,
            fmt=ExportFormat.CSV,
            now=now,
        )

    if generate_xlsx:
        _generate_export_file(
            dataset=dataset,
            req=req,
            hospital_name=hospital_name,
            params_hash=params_hash,
            db_path=db_path,
            db_mtime_ns=db_mtime_ns,
            row_count=row_count,
            ttl_seconds=ttl_seconds,
            fmt=ExportFormat.XLSX,
            now=now,
        )

    csv_cached = resolve_cached_export_file(
        dataset_key=dataset_key,
        fmt=ExportFormat.CSV,
        hospital_id=req.hospital_id,
        params_hash=params_hash,
    )
    xlsx_cached = resolve_cached_export_file(
        dataset_key=dataset_key,
        fmt=ExportFormat.XLSX,
        hospital_id=req.hospital_id,
        params_hash=params_hash,
    )

    if csv_cached or xlsx_cached:
        st.divider()

    if csv_cached:
        _render_download_button(
            fmt=ExportFormat.CSV,
            file_path=csv_cached[0],
            file_name=csv_cached[1],
            row_count=csv_cached[2],
        )

    if xlsx_cached:
        _render_download_button(
            fmt=ExportFormat.XLSX,
            file_path=xlsx_cached[0],
            file_name=xlsx_cached[1],
            row_count=xlsx_cached[2],
        )

    return run_preview


def render_preview_section(
    *,
    dataset: ExportDataset,
    req: ExportRequest,
    params_hash: str,
    preview_limit: int,
    run_preview: bool,
    row_count: int,
    db_path: str,
    db_mtime_ns: int,
) -> None:
    preview_df_key = f'obt_export:{dataset.key}:preview_df'
    preview_hash_key = f'obt_export:{dataset.key}:last_preview_hash'
    preview_params_hash = f'{params_hash}|{int(preview_limit)}'

    if run_preview:
        with st.spinner('DuckDB 조회 중...'):
            try:
                if row_count <= 0:
                    preview_df = get_preview_df(
                        dataset=dataset,
                        req=req,
                        db_path=db_path,
                        db_mtime_ns=db_mtime_ns,
                        limit=1,
                    ).iloc[:0]
                else:
                    preview_df = get_preview_df(
                        dataset=dataset,
                        req=req,
                        db_path=db_path,
                        db_mtime_ns=db_mtime_ns,
                        limit=int(preview_limit),
                    )
            except Exception as exc:
                st.error(str(exc))
                st.stop()

        st.session_state[preview_df_key] = preview_df
        st.session_state[preview_hash_key] = preview_params_hash

    preview_df = st.session_state.get(preview_df_key)
    last_preview_params_hash = st.session_state.get(preview_hash_key)

    st.divider()
    st.subheader('미리보기')

    if last_preview_params_hash is None:
        st.info('미리보기 조회를 실행하세요.')
        return
    if last_preview_params_hash != preview_params_hash:
        st.info('필터가 변경되었습니다. 미리보기 조회를 다시 실행하세요.')
        return
    if preview_df is None:
        st.info('미리보기 조회를 실행하세요.')
        return

    st.caption(f'전체 {row_count:,}행 중 최근 {min(len(preview_df), int(preview_limit)):,}행 표시')
    st.dataframe(preview_df, width='stretch')


def _generate_export_file(
    *,
    dataset: ExportDataset,
    req: ExportRequest,
    hospital_name: str,
    params_hash: str,
    db_path: str,
    db_mtime_ns: int,
    row_count: int,
    ttl_seconds: int,
    fmt: ExportFormat,
    now: datetime,
) -> None:
    dataset_key = dataset.key
    with st.spinner(f'{fmt.label} 생성 중(시간이 걸릴 수 있습니다)...'):
        try:
            clear_export_state(dataset_key=dataset_key, fmt=fmt)
            cleanup_tenant_exports(hospital_id=req.hospital_id, max_age_seconds=ttl_seconds)

            file_name = build_download_filename(
                dataset=dataset,
                req=req,
                hospital_name=hospital_name,
                fmt=fmt,
                now=now,
            )
            export_file_id, output_path = prepare_output_path(hospital_id=req.hospital_id, fmt=fmt)

            query = dataset.build_export_query(req)
            export_query(
                db_path=db_path,
                db_mtime_ns=db_mtime_ns,
                query=query,
                output_path=output_path,
                fmt=fmt,
                sheet_name=getattr(dataset, 'excel_sheet_name', 'Data'),
            )
            finalize_export_file(output_path)

            store_export_state(
                dataset_key=dataset_key,
                fmt=fmt,
                state=ExportState(
                    hospital_id=req.hospital_id,
                    file_id=export_file_id,
                    file_name=file_name,
                    params_hash=params_hash,
                    row_count=row_count,
                ),
            )
            st.success(f'{fmt.label}가 준비되었습니다.')
        except DuckDbServiceError as exc:
            st.error(str(exc))
        except Exception as exc:
            st.error('파일 생성에 실패했습니다. 잠시 후 다시 시도해 주세요.')
            st.caption(str(exc))


def _render_download_button(*, fmt: ExportFormat, file_path, file_name: str, row_count: int) -> None:
    st.caption(f'생성된 {fmt.label}: {row_count:,}행')
    with open(file_path, 'rb') as f:
        st.download_button(
            f'{fmt.label} 다운로드',
            data=f,
            file_name=file_name,
            mime=fmt.mime,
            type='primary',
            use_container_width=True,
        )
