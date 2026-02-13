from datetime import datetime

import jinja2
import pandas as pd
import pytz
import streamlit as st

from utils.db_utils import init_postgresql_engine, save_to_postgresql, get_tables_in_schema, run_query
from utils.gsheet_utils import get_sheet_data, google_serial_to_datetime

# 설정 상수
SHEET_KEY = "1w2BnXnoVwk6kRc7EX9llMlfl2okQowrwfMyWQ01WKrM"
WORKSHEET_ID = "1102902658"
SCHEMA_NAME = 'product_csv'
SQL_TEMPLATE_FILE = "homepage/product_update.sql"
EXPECTED_HEADERS = [
    "확정 코드",
    "[KR] 1차 분류", "[EN] 1차 분류", "[JA] 1차 분류", "[ZH] 1차 분류",
    "2차 분류 코드", "[KR] 2차 분류", "[EN] 2차 분류", "[JA] 2차 분류", "[ZH] 2차 분류",
    "[KR] 카테고리 설명", "[EN] 카테고리 설명", "[JA] 카테고리 설명", "[ZH] 카테고리 설명",
    "KR", "EN", "JA", "ZH",
    "[KR] 노출 상품명", "[EN] 노출 상품명", "[JA] 노출 상품명", "[ZH] 노출 상품명",
    "[KR] 시술 부가 설명", "[EN] 시술 부가 설명", "[JA] 시술 부가 설명", "[ZH] 시술 부가 설명",
    "할인가", "시작일", "종료일", "이벤트 순서", "정상가",
]

# 상품 상수
CONSULTATION_PRODUCT = {
    "확정 코드": "XX00001",
    "[KR] 1차 분류": None, "[EN] 1차 분류": None, "[JA] 1차 분류": None, "[ZH] 1차 분류": None,
    "2차 분류 코드": None, "[KR] 2차 분류": None, "[EN] 2차 분류": None, "[JA] 2차 분류": None, "[ZH] 2차 분류": None,
    "[KR] 카테고리 설명": None, "[EN] 카테고리 설명": None, "[JA] 카테고리 설명": None, "[ZH] 카테고리 설명": None,
    "KR": "O", "EN": "O", "JA": "O", "ZH": "O",
    "[KR] 노출 상품명": "간편 상담 예약",
    "[EN] 노출 상품명": "Consultation Appointment",
    "[JA] 노출 상품명": "簡単相談予約",
    "[ZH] 노출 상품명": "简易咨询预约",
    "[KR] 시술 부가 설명": "내원하여 상담 진행 후 시술 받을 상품을 결정해요.",
    "[EN] 시술 부가 설명": "After your visit and consultation, you'll decide on your treatment options.",
    "[JA] 시술 부가 설명": "来院して相談後、施術を受ける商品を決定します。",
    "[ZH] 시술 부가 설명": "到院咨询后决定接受施术的项目。",
    "할인가": 0,
    "시작일": None,
    "종료일": None,
    "이벤트 순서": None,
    "정상가": 0,
}

FOLLOWUP_PRODUCT = {
    "확정 코드": "XX00002",
    "[KR] 1차 분류": None, "[EN] 1차 분류": None, "[JA] 1차 분류": None, "[ZH] 1차 분류": None,
    "2차 분류 코드": None, "[KR] 2차 분류": None, "[EN] 2차 분류": None, "[JA] 2차 분류": None, "[ZH] 2차 분류": None,
    "[KR] 카테고리 설명": None, "[EN] 카테고리 설명": None, "[JA] 카테고리 설명": None, "[ZH] 카테고리 설명": None,
    "KR": "O", "EN": "O", "JA": "O", "ZH": "O",
    "[KR] 노출 상품명": "재방문 예약",
    "[EN] 노출 상품명": "Follow-up Appointment",
    "[JA] 노출 상품명": "再訪問予約",
    "[ZH] 노출 상품명": "复诊预约",
    "[KR] 시술 부가 설명": "기존에 결제한 시술을 예약해요.",
    "[EN] 시술 부가 설명": "Reserve a previously paid treatment.",
    "[JA] 시술 부가 설명": "以前に決済した施術を予約します。",
    "[ZH] 시술 부가 설명": "预约之前已支付的施术。",
    "할인가": 0,
    "시작일": None,
    "종료일": None,
    "이벤트 순서": None,
    "정상가": 0,
}

# 세션 상태 초기화
if 'df' not in st.session_state:
    st.session_state.df = None


# 기본 테이블 이름 생성 함수
def get_default_table_name():
    """현재 시간 기준으로 기본 테이블 이름을 생성"""
    seoul_timezone = pytz.timezone("Asia/Seoul")
    current_time = datetime.now(tz=seoul_timezone).strftime("%Y%m%d_%H%M%S")
    return f'seye_product_{current_time}'


# 페이지 타이틀 설정
st.title('상품 관리')

# 탭 생성
tab1, tab2 = st.tabs(["데이터 관리", "데이터 적용"])


def load_data_from_sheets():
    """Google Sheet에서 데이터를 불러옴"""
    try:
        # Google Sheet에서 데이터 가져오기
        df = get_sheet_data(
            SHEET_KEY,
            worksheet_id=WORKSHEET_ID,
            expected_headers=EXPECTED_HEADERS
        )

        df = df[df['확정 코드'] != ""]

        # Ensure new rows have all columns from the original df
        new_rows_df = pd.DataFrame([CONSULTATION_PRODUCT, FOLLOWUP_PRODUCT])
        # Align columns - crucial if sheet columns change order or new ones are added
        new_rows_df = new_rows_df.reindex(columns=df.columns)

        # Append new rows
        df = pd.concat([df, new_rows_df], ignore_index=True)

        df["시작일"] = df["시작일"].apply(google_serial_to_datetime).dt.tz_localize("Asia/Seoul")
        df["종료일"] = df["종료일"].apply(google_serial_to_datetime).dt.tz_localize("Asia/Seoul")
        df["이벤트 순서"] = df["이벤트 순서"].replace('', None).astype('Int64')

        # 순차적인 행 번호 추가
        df['rownumber'] = df.index + 1

        st.session_state.df = df
        st.success("데이터를 성공적으로 불러왔습니다.")
    except Exception as e:
        st.error(f"데이터 가져오기 오류: {str(e)}")
        st.exception(e)  # Also show traceback for debugging


# 데이터 관리 탭 내용
with tab1:
    st.link_button(url=f"https://docs.google.com/spreadsheets/d/{SHEET_KEY}",
                   label="Google Sheets 열기")

    # Google Sheets 데이터 불러오기 섹션
    st.subheader('Google Sheets에서 상품 데이터 가져오기')

    # '데이터 불러오기' 버튼
    load_data = st.button("데이터 불러오기", key='load_button')

    # 데이터 표시 섹션
    if load_data:
        load_data_from_sheets()


def save_data_to_database(df, table_name):
    """데이터프레임을 PostgreSQL 데이터베이스에 저장"""
    if not table_name.strip():
        st.error("테이블 이름을 입력해주세요.")
        return

    # 엔진 초기화
    engine, error = init_postgresql_engine()
    if not engine:
        st.error(error)
        return

    # 데이터 저장
    success, success_msg, info_msg = save_to_postgresql(df, engine, table_name, SCHEMA_NAME)
    if success:
        if info_msg:
            st.warning(info_msg)
        st.success(success_msg)
    else:
        st.error(info_msg)  # 실패 시 에러 메시지 표시


# 데이터가 세션 상태에 있으면 표시
with tab1:
    if st.session_state.df is not None:
        df = st.session_state.df

        # 데이터프레임 표시
        st.subheader("상품 데이터")
        st.dataframe(df)

        # PostgreSQL에 저장하는 섹션
        st.subheader("PostgreSQL에 데이터 저장")

        # 테이블 이름 입력 필드
        default_table_name = get_default_table_name()
        table_name = st.text_input("테이블 이름", value=default_table_name,
                                   help="저장할 PostgreSQL 테이블 이름을 입력하세요")

        # 저장 버튼
        save_to_db = st.button("데이터베이스에 저장", key='save_button')

        if save_to_db:
            save_data_to_database(df, table_name)


def display_table_preview(engine, selected_table):
    """선택된 테이블 내용 미리보기"""
    with st.expander("테이블 내용 미리보기", expanded=False):
        preview_query = f"SELECT * FROM {SCHEMA_NAME}.{selected_table} order by rownumber"
        with st.spinner("테이블 데이터 로드 중..."):
            preview_df, preview_error = run_query(engine, preview_query)

        if preview_error:
            st.error(f"테이블 내용 로드 오류: {preview_error}")
            return

        # 행 수 표시
        row_count_query = f"SELECT COUNT(*) FROM {SCHEMA_NAME}.{selected_table}"
        row_count_df, row_count_error = run_query(engine, row_count_query)
        if not row_count_error and not row_count_df.empty:
            total_rows = row_count_df.iloc[0, 0]
            st.info(f"전체 행 수: {total_rows:,}개")

        # 데이터프레임 표시
        st.dataframe(preview_df)


def run_sql_script(engine, rendered_sql):
    """SQL 스크립트 실행"""
    with st.spinner("상품 적용 중..."):
        # COMMIT 또는 ROLLBACK 선택에 따라 SQL 수정
        final_sql = rendered_sql
        result_df, query_error = run_query(engine, final_sql)

        if query_error:
            st.error(query_error)
        else:
            st.success("상품 적용 완료")


# 데이터 조회 탭
with tab2:
    st.subheader("상품 데이터 적용")

    # 데이터베이스 연결
    engine, error = init_postgresql_engine()
    if not engine:
        st.error(error)
    else:
        # 테이블 목록 가져오기
        tables, tables_error = get_tables_in_schema(engine, SCHEMA_NAME)

        if tables_error:
            st.error(tables_error)
        elif not tables:
            st.warning(f"스키마 '{SCHEMA_NAME}'에 테이블이 없습니다.")
        else:
            sorted_tables = sorted(tables, reverse=True)
            # 테이블 선택 드롭다운
            selected_table = st.selectbox(
                "테이블 선택",
                options=sorted_tables,
                help="조회할 테이블을 선택하세요"
            )

            if selected_table:
                # 선택된 테이블 내용 미리보기
                display_table_preview(engine, selected_table)

                # SQL 파일 내용 읽기
                try:
                    with open(SQL_TEMPLATE_FILE, "r") as f:
                        sql_template = f.read()

                    # Jinja2 환경 설정 및 템플릿 렌더링
                    template_env = jinja2.Environment(autoescape=True)
                    template = template_env.from_string(sql_template)

                    # 변수 지정 및 템플릿 렌더링
                    rendered_sql = template.render(source_table=f"{SCHEMA_NAME}.{selected_table}")

                    # 적용 버튼
                    apply_sql_button = st.button("상품 적용하기", key="apply_sql_button")

                    if apply_sql_button:
                        run_sql_script(engine, rendered_sql)
                except Exception as e:
                    st.error(f"상품 적용 오류: {str(e)}")
                    st.exception(e)  # Also show traceback for debugging
