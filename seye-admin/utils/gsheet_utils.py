import base64
import json
import os

import streamlit as st
import gspread
import pandas as pd
from gspread.utils import ValueRenderOption

def get_google_sheets_service():
    try:
        credentials_base64 = os.environ["GOOGLE_SERVICE_ACCOUNT_API_KEY"]
        credentials_json = json.loads(base64.b64decode(credentials_base64).decode('utf-8'))
        gc = gspread.service_account_from_dict(credentials_json)
        return gc
    except Exception as e:
        st.error(f"Google Sheets API 연결 오류: {e}")
        return None


def get_sheet_data(sheet_key, worksheet_id, expected_headers=None):
    """
    Google Sheets에서 데이터를 가져와 pandas DataFrame으로 변환합니다.

    Parameters:
    - sheet_key: Google Sheet의 키 (URL에서 확인 가능)
    - worksheet_id: 워크시트 ID (URL에서 확인 가능, gid)

    Returns:
    - 시트 데이터가 포함된 pandas DataFrame
    """

    gc = get_google_sheets_service()

    # 스프레드시트와 특정 워크시트 열기
    spreadsheet = gc.open_by_key(sheet_key)

    worksheet = spreadsheet.get_worksheet_by_id(worksheet_id)

    # 모든 값 가져오기
    data = worksheet.get_all_records(expected_headers=expected_headers,
                                     numericise_ignore=["all"],
                                     value_render_option=ValueRenderOption.unformatted)

    # data if expected_headers:
    if expected_headers is None:
        return pd.DataFrame(data)

    filtered_data = []
    for row in data:
        filtered_row = {k: v for k, v in row.items() if k in expected_headers}
        filtered_data.append(filtered_row)

    return pd.DataFrame(filtered_data)


def google_serial_to_datetime(serial):
    try:
        serial = int(serial)
        return pd.to_datetime('1899-12-30') + pd.to_timedelta(serial, unit='D')
    except:
        return pd.NaT
