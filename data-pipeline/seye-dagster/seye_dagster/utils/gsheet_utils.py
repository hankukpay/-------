import gspread
import pandas as pd
import random
import time
from dagster import AssetExecutionContext
from gspread.exceptions import APIError
from gspread.utils import rowcol_to_a1
from typing import Union, List, Optional, Dict, Any, Callable

LOCKED_HEADER = {"red": 0.60, "green": 0.60, "blue": 0.60}
LOCKED_FIRST_BAND = {"red": 0.88, "green": 0.88, "blue": 0.88}
LOCKED_SECOND_BAND = {"red": 1.00, "green": 1.00, "blue": 1.00}
EXTRA_HEADER = {"red": 0.80, "green": 0.80, "blue": 0.80}
EXTRA_FIRST_BAND = {"red": 0.95, "green": 0.95, "blue": 0.95}
EXTRA_SECOND_BAND = {"red": 1.00, "green": 1.00, "blue": 1.00}


def execute_with_retry(
        func: Callable,
        context: AssetExecutionContext,
        description: str,
        max_retries: int = 2,
        base_delay: float = 60.0,
        factor: float = 2.0,
        *args,
        **kwargs
):
    for attempt in range(max_retries):
        try:
            return func(*args, **kwargs)
        except APIError as e:
            retryable_status_codes = [429, 500, 503]
            if hasattr(e, 'response') and e.response.status_code in retryable_status_codes:
                if attempt < max_retries - 1:
                    delay = (base_delay * (factor ** attempt)) + random.uniform(0, 1)
                    delay = max(delay, 60.0)
                    context.log.warning(
                        f"Google Sheets API 오류 (상태 코드: {e.response.status_code})로 '{description}' 작업 실패. "
                        f"시도 {attempt + 1}/{max_retries}. {delay:.2f}초 후 재시도합니다..."
                    )
                    time.sleep(delay)
                else:
                    context.log.error(f"'{description}' 작업 중 Google Sheets API 오류 발생: {e}")
                    raise
        except Exception as e:
            context.log.error(f"'{description}' 작업 중 예기치 않은 오류 발생: {e}")
            raise
    raise Exception(f"'{description}' 작업 최대 재시도 후에도 성공하지 못했습니다.")


def write_grouped_sheets(
        df: pd.DataFrame,
        spreadsheet: gspread.Spreadsheet,
        group_by: Union[str, List[str]],
        prefix: str,
        context: AssetExecutionContext,
        editor_users_emails: Optional[List[str]] = None,
        extra_rows: int = 0,
        extra_cols: int = 0,
        extra_headers: Optional[List[str]] = None,
        select_columns: Optional[List[str]] = None,
        clear_before_update: bool = True,
        sort_sheets: bool = False,
        column_formats: Optional[Dict[str, Dict[str, Any]]] = None,
) -> None:
    if isinstance(group_by, str):
        group_cols: List[str] = [group_by]
    else:
        group_cols = group_by

    missing = [c for c in group_cols if c not in df.columns]
    if missing:
        raise ValueError(f"write_grouped_sheets: 데이터프레임에 없는 group by 컬럼 {missing}")

    if select_columns is not None:
        missing_sel = [c for c in select_columns if c not in df.columns]
        if missing_sel:
            raise ValueError(f"write_grouped_sheets: 데이터프레임에 없는 select 컬럼 {missing_sel}")

    existing_worksheets = execute_with_retry(spreadsheet.worksheets, context, "스프레드시트의 모든 워크시트 가져오기")
    existing = [ws.title for ws in existing_worksheets]

    for key, group in df.groupby(group_cols, sort=False):
        key_str = "_".join(str(k) for k in key) if isinstance(key, tuple) else str(key)
        sheet_name = f"{prefix}{key_str}"

        if select_columns is not None:
            group_data = group[select_columns]
        else:
            group_data = group

        needed_rows = len(group_data) + 1
        needed_cols = len(group_data.columns)

        if sheet_name not in existing:
            execute_with_retry(
                spreadsheet.add_worksheet,
                context,
                f"[{sheet_name}] 워크시트 생성",
                title=sheet_name,
                rows=needed_rows + extra_rows,
                cols=needed_cols + extra_cols,
            )
            context.log.info(f"[{sheet_name}] 생성 (rows={needed_rows}, cols={needed_cols})")
            existing.append(sheet_name)

        ws = execute_with_retry(spreadsheet.worksheet, context, f"[{sheet_name}] 워크시트 가져오기", title=sheet_name)
        
        if ws.row_count < needed_rows + extra_rows or ws.col_count < needed_cols + extra_cols:
            new_rows = max(ws.row_count, needed_rows + extra_rows)
            new_cols = max(ws.col_count, needed_cols + extra_cols)
            execute_with_retry(
                ws.resize, 
                context, 
                f"[{sheet_name}] 크기 조정", 
                rows=new_rows, 
                cols=new_cols
            )
            context.log.info(f"[{sheet_name}] 크기 조정 -> rows={new_rows}, cols={new_cols}")

        clear_end = rowcol_to_a1(needed_rows, needed_cols)
        clear_range = f"A1:{clear_end}"
        if clear_before_update:
            execute_with_retry(
                ws.batch_clear, 
                context, 
                f"[{sheet_name}] 범위 {clear_range} 초기화", 
                ranges=[clear_range]
            )
            context.log.info(f"[{sheet_name}] cleared range {clear_range}")
        else:
            context.log.info(f"[{sheet_name}] skip clearing range {clear_range}")

        headers = list(group_data.columns)
        execute_with_retry(
            ws.update, 
            context, 
            f"[{sheet_name}] 헤더 업데이트", 
            values=[headers], 
            range_name='A1'
        )
        if not group_data.empty:
            execute_with_retry(
                ws.update, 
                context, 
                f"[{sheet_name}] 데이터 업데이트", 
                values=group_data.values.tolist(), 
                range_name='A2'
            )
        context.log.info(f"[{sheet_name}] 데이터 업데이트: {len(group_data)} rows")

        apply_protection(
            spreadsheet,
            ws,
            start_row=0,
            end_row=needed_rows,
            start_col=0,
            end_col=needed_cols,
            editor_users_emails=editor_users_emails,
            context=context,
            protection_id="DG_GSHEET_PROT_DATA",
        )

        apply_protection(
            spreadsheet,
            ws,
            start_row=0,
            end_row=1,
            start_col=0,
            end_col=needed_cols + extra_cols,
            editor_users_emails=editor_users_emails,
            context=context,
            protection_id="DG_GSHEET_PROT_HEADER",
        )

        apply_banding(
            spreadsheet,
            ws,
            start_row=0,
            end_row=needed_rows,
            start_col=0,
            end_col=needed_cols,
            context=context,
            header_color=LOCKED_HEADER,
            first_band_color=LOCKED_FIRST_BAND,
            second_band_color=LOCKED_SECOND_BAND,
        )

        if extra_cols:
            if extra_headers:
                start = needed_cols + 1
                end = needed_cols + extra_cols
                rng = f"{rowcol_to_a1(1, start)}:{rowcol_to_a1(1, end)}"
                execute_with_retry(
                    ws.update, 
                    context, 
                    f"[{sheet_name}] 추가 헤더 업데이트", 
                    values=[extra_headers], 
                    range_name=rng
                )

            apply_banding(
                spreadsheet,
                ws,
                start_row=0,
                end_row=needed_rows,
                start_col=needed_cols,
                end_col=needed_cols + extra_cols,
                context=context,
                header_color=EXTRA_HEADER,
                first_band_color=EXTRA_FIRST_BAND,
                second_band_color=EXTRA_SECOND_BAND,
            )

        apply_freeze(
            spreadsheet,
            ws,
            context,
        )

        if column_formats:
            apply_column_formats(
                spreadsheet,
                ws,
                headers=group_data.columns.tolist() + (extra_headers or []),
                formats=column_formats,
                context=context,
            )

        header_range = f"A1:{rowcol_to_a1(1, needed_cols + extra_cols)}"
        execute_with_retry(
            ws.format, 
            context, 
            f"[{sheet_name}] 헤더 서식 지정", 
            ranges=header_range,
            format={"textFormat": {"bold": True}}
        )

    if sort_sheets:
        apply_sort(spreadsheet, context)



def apply_protection(
        spreadsheet: gspread.Spreadsheet,
        ws: gspread.Worksheet,
        start_row: int,
        end_row: int,
        start_col: int,
        end_col: int,
        editor_users_emails: List[str],
        context: AssetExecutionContext,
        protection_id: str = "DG_GSHEET_PROT",
) -> None:
    sheet_id = int(ws.id)
    existing_props = execute_with_retry(
        spreadsheet.list_protected_ranges,
        context,
        f"[{ws.title}] 기존 보호된 범위 목록 가져오기",
        sheetid=sheet_id
    )
    matched = [
        pr for pr in existing_props
        if pr.get("description", "") == protection_id
    ]

    prot_body = {
        "range": {
            "sheetId": sheet_id,
            "startRowIndex": start_row,
            "endRowIndex": end_row,
            "startColumnIndex": start_col,
            "endColumnIndex": end_col,
        },
        "description": protection_id,
        "editors": {"users": editor_users_emails},
    }

    requests = []
    if matched:
        for pr in matched:
            pr_id = pr["protectedRangeId"]
            requests.append({
                "updateProtectedRange": {
                    "protectedRange": {**prot_body, "protectedRangeId": pr_id},
                    "fields": "range,editors,description",
                }
            })
    else:
        requests.append({
            "addProtectedRange": {
                "protectedRange": prot_body,
            }
        })
    
    execute_with_retry(
        spreadsheet.batch_update,
        context,
        f"[{ws.title}] 보호된 범위 업데이트/추가 ({protection_id})",
        body={"requests": requests}
    )
    context.log.info(f"[{ws.title}] Protected Range Created")


def apply_banding(
        spreadsheet: gspread.Spreadsheet,
        ws: gspread.Worksheet,
        start_row: int,
        end_row: int,
        start_col: int,
        end_col: int,
        context: AssetExecutionContext,
        header_color: Optional[Dict[str, float]] = None,
        first_band_color: Optional[Dict[str, float]] = None,
        second_band_color: Optional[Dict[str, float]] = None,
) -> None:
    sheet_id = int(ws.id)
    meta = execute_with_retry(
        spreadsheet.fetch_sheet_metadata,
        context,
        f"[{ws.title}] 시트 메타데이터 가져오기"
    )
    sheets = meta.get("sheets", [])
    sheet_meta = next((s for s in sheets if s["properties"]["sheetId"] == sheet_id), None)
    existing_banding = sheet_meta.get("bandedRanges", []) if sheet_meta else []

    requests: List[Dict[str, Any]] = []

    for br in existing_banding:
        rng = br.get("range", {})
        if rng.get("startRowIndex", -1) == start_row and rng.get("startColumnIndex", -1) == start_col:
            requests.append({
                "deleteBanding": {
                    "bandedRangeId": br["bandedRangeId"],
                }
            })

    hc = header_color or {"red": 0.459, "green": 0.459, "blue": 0.459}
    fbc = first_band_color or {"red": 0.961, "green": 0.961, "blue": 0.961}
    sbc = second_band_color or {"red": 1, "green": 1, "blue": 1}

    requests.append({
        "addBanding": {
            "bandedRange": {
                "range": {
                    "sheetId": sheet_id,
                    "startRowIndex": start_row,
                    "endRowIndex": end_row,
                    "startColumnIndex": start_col,
                    "endColumnIndex": end_col,
                },
                "rowProperties": {
                    "headerColor": hc,
                    "firstBandColor": fbc,
                    "secondBandColor": sbc,
                },
            }
        }
    })

    execute_with_retry(
        spreadsheet.batch_update,
        context,
        f"[{ws.title}] 교차 색상 적용",
        body={"requests": requests}
    )
    context.log.info(
        f"[{ws.title}] Updated bandedRange"
    )


def apply_freeze(
        spreadsheet: gspread.Spreadsheet,
        ws: gspread.Worksheet,
        context: AssetExecutionContext,
        freeze_rows: int = 1,
        freeze_cols: int = None,
) -> None:
    sheet_id = int(ws.id)
    requests = [{
        "updateSheetProperties": {
            "properties": {
                "sheetId": sheet_id,
                "gridProperties": {
                    "frozenRowCount": freeze_rows,
                    "frozenColumnCount": freeze_cols,
                }
            },
            "fields": "gridProperties.frozenRowCount, gridProperties.frozenColumnCount",
        }
    }]
    execute_with_retry(
        spreadsheet.batch_update,
        context,
        f"[{ws.title}] 틀 고정 적용",
        body={"requests": requests}
    )
    context.log.info(f"[{ws.title}] 헤더 고정")


def apply_sort(
        spreadsheet: gspread.Spreadsheet,
        context: AssetExecutionContext,
) -> None:
    worksheets = execute_with_retry(
        spreadsheet.worksheets,
        context,
        "스프레드시트의 모든 워크시트 가져오기"
    )
    sorted_ws = sorted(worksheets, key=lambda ws: ws.title, reverse=True)
    requests = [
        {
            "updateSheetProperties": {
                "properties": {
                    "sheetId": ws.id,
                    "index": idx
                },
                "fields": "index"
            }
        }
        for idx, ws in enumerate(sorted_ws)
    ]
    if requests:
        execute_with_retry(
            spreadsheet.batch_update,
            context,
            "워크시트 정렬 적용",
            body={"requests": requests}
        )
        context.log.info("시트 탭 순서 내림차순 정렬 완료")


def apply_column_formats(
        spreadsheet: gspread.Spreadsheet,
        ws: gspread.Worksheet,
        headers: List[str],
        formats: Dict[str, Dict[str, Any]],
        context: AssetExecutionContext,
) -> None:
    requests: List[Dict[str, Any]] = []
    for col_idx, col_name in enumerate(headers):
        if col_name not in formats:
            continue

        spec = formats[col_name]
        width = spec.get("width")
        if width is not None:
            requests.append({
                "updateDimensionProperties": {
                    "range": {
                        "sheetId": ws.id,
                        "dimension": "COLUMNS",
                        "startIndex": col_idx,
                        "endIndex": col_idx + 1
                    },
                    "properties": {"pixelSize": width},
                    "fields": "pixelSize"
                }
            })

        wrap = spec.get("wrap")
        if wrap is not None:
            requests.append({
                "repeatCell": {
                    "range": {
                        "sheetId": ws.id,
                        "startRowIndex": 0,
                        "endRowIndex": ws.row_count,
                        "startColumnIndex": col_idx,
                        "endColumnIndex": col_idx + 1
                    },
                    "cell": {
                        "userEnteredFormat": {
                            "wrapStrategy": wrap
                        }
                    },
                    "fields": "userEnteredFormat.wrapStrategy"
                }
            })

        validation = spec.get("validation")
        if validation and isinstance(validation, list):
            values = [{"userEnteredValue": str(v)} for v in validation]
            requests.append({
                "setDataValidation": {
                    "range": {
                        "sheetId": ws.id,
                        "startRowIndex": 1,
                        "endRowIndex": ws.row_count,
                        "startColumnIndex": col_idx,
                        "endColumnIndex": col_idx + 1,
                    },
                    "rule": {
                        "condition": {
                            "type": "ONE_OF_LIST",
                            "values": values,
                        },
                        "strict": True,
                        "showCustomUi": True
                    }
                }
            })

    if requests:
        execute_with_retry(
            spreadsheet.batch_update,
            context,
            f"[{ws.title}] 컬럼 서식 적용",
            body={"requests": requests}
        )
        context.log.info("컬럼 너비 조정 완료")
