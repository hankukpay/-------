from datetime import datetime

import pandas as pd
import streamlit as st

from utils.db_utils import init_postgresql_engine, run_query
from utils.gsheet_utils import get_google_sheets_service


def initialize_database():
    engine, error = init_postgresql_engine(database="crmmarketing")
    if error:
        st.error(f"데이터베이스 연결 오류: {error}")
        return False

    try:
        create_schema_query = "CREATE SCHEMA IF NOT EXISTS crmmarketing;"
        result, error = run_query(engine, create_schema_query)
        if error:
            st.error(f"스키마 생성 오류: {error}")
            return False

        create_table_query = """
        CREATE TABLE IF NOT EXISTS crmmarketing.hospitals (
            id SERIAL PRIMARY KEY,
            hospital_name VARCHAR(100) NOT NULL,
            created_at_tz TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
            google_sheet_id VARCHAR(100),
            google_sheet_url VARCHAR(255),
            is_active BOOLEAN DEFAULT TRUE
        );
        """
        result, error = run_query(engine, create_table_query)
        if error:
            st.error(f"테이블 생성 오류: {error}")
            return False

        create_index_query = """
        CREATE UNIQUE INDEX IF NOT EXISTS uq_hospitals_name
            ON crmmarketing.hospitals (hospital_name);
        """
        result, error = run_query(engine, create_index_query)
        if error:
            st.error(f"유니크 인덱스 생성 오류: {error}")
            return False

        return True
    except Exception as e:
        st.error(f"데이터베이스 초기화 오류: {e}")
        return False


def create_google_sheet(hospital_name):
    try:
        gc = get_google_sheets_service()
        if not gc:
            st.error("Google Sheets 서비스에 연결할 수 없습니다.")
            return None, None

        today = datetime.now().strftime("%y%m%d")
        sheet_title = f"우상향 - {hospital_name} - Created {today}"
        folder_id = "1UisTNEKOmePO5aAcU9GFoPiSiUzTyjbk"
        sh = gc.create(sheet_title, folder_id)

        sheet_id = sh.id
        sheet_url = f"https://docs.google.com/spreadsheets/d/{sheet_id}"
        return sheet_id, sheet_url
    except Exception as e:
        st.error(f"Google 시트 생성 오류: {e}")
        return None, None


def create_hospital(hospital_name):
    if not hospital_name:
        return False, "병원 이름을 입력해주세요."

    engine, error = init_postgresql_engine(database="crmmarketing")
    if error:
        return False, f"데이터베이스 연결 오류: {error}"

    # First insert the hospital without Google Sheet details
    insert_query = """
    INSERT INTO crmmarketing.hospitals
    (hospital_name)
    VALUES (:hospital_name)
    RETURNING id;
    """

    params = {
        "hospital_name": hospital_name
    }

    result, error = run_query(engine, insert_query, params)
    if error:
        low = error.lower()
        if "duplicate" in low or "unique" in low or "uq_hospitals_name" in low:
            return False, f"이미 '{hospital_name}' 이름의 병원이 등록되어 있습니다."

        return False, f"병원 등록 중 오류가 발생했습니다: {error}"

    if result.empty:
        return False, "병원 등록 중 오류가 발생했습니다: 반환된 ID가 없습니다."
    
    # Get the hospital ID
    hospital_id = int(result.iloc[0, 0])
    
    # Now create Google Sheet for the registered hospital
    sheet_id, sheet_url = create_google_sheet(hospital_name)
    if not sheet_id:
        # Hospital was registered but Google Sheet creation failed
        st.warning("병원은 등록되었으나 Google 시트 생성에 실패했습니다.")
    else:
        # Update the hospital record with Google Sheet details
        update_query = """
        UPDATE crmmarketing.hospitals
        SET google_sheet_id = :sheet_id, google_sheet_url = :sheet_url
        WHERE id = :hospital_id;
        """
        
        update_params = {
            "sheet_id": sheet_id,
            "sheet_url": sheet_url,
            "hospital_id": hospital_id
        }
        
        _, update_error = run_query(engine, update_query, update_params)
        if update_error:
            st.warning(f"Google 시트 정보 업데이트 실패: {update_error}")

    return True, f"병원 '{hospital_name}'이(가) 성공적으로 생성되었습니다. (ID: {hospital_id})"


def get_hospitals():
    engine, error = init_postgresql_engine(database="crmmarketing")
    if error:
        st.error(f"데이터베이스 연결 오류: {error}")
        return pd.DataFrame()

    query = """
    SELECT id, hospital_name, created_at_tz, google_sheet_url, is_active
    FROM crmmarketing.hospitals
    ORDER BY is_active DESC, created_at_tz DESC;
    """

    result, error = run_query(engine, query)
    if error:
        st.error(f"병원 목록 조회 오류: {error}")
        return pd.DataFrame()

    return result


def inactivate_hospital(hospital_id):
    engine, error = init_postgresql_engine(database="crmmarketing")
    if error:
        return False, f"데이터베이스 연결 오류: {error}"

    update_query = """
    UPDATE crmmarketing.hospitals
    SET is_active = FALSE
    WHERE id = :hospital_id
    RETURNING hospital_name;
    """

    params = {"hospital_id": hospital_id}

    result, error = run_query(engine, update_query, params)
    if error:
        return False, f"병원 비활성화 중 오류가 발생했습니다: {error}"

    if not result.empty:
        hospital_name = result.iloc[0, 0]
        return True, f"병원 '{hospital_name}'이(가) 성공적으로 비활성화되었습니다."
    else:
        return False, f"병원 ID {hospital_id}을(를) 찾을 수 없습니다."


def activate_hospital(hospital_id):
    engine, error = init_postgresql_engine(database="crmmarketing")
    if error:
        return False, f"데이터베이스 연결 오류: {error}"

    update_query = """
    UPDATE crmmarketing.hospitals
    SET is_active = TRUE
    WHERE id = :hospital_id
    RETURNING hospital_name;
    """

    params = {"hospital_id": hospital_id}
    result, error = run_query(engine, update_query, params)
    if error:
        return False, f"병원 활성화 중 오류가 발생했습니다: {error}"

    if not result.empty:
        hospital_name = result.iloc[0, 0]
        return True, f"병원 '{hospital_name}'이(가) 성공적으로 활성화되었습니다."
    else:
        return False, f"병원 ID {hospital_id}을(를) 찾을 수 없습니다."


def hospital_management():
    st.title("병원 관리")

    if not initialize_database():
        st.error("데이터베이스 초기화에 실패했습니다. 관리자에게 문의하세요.")
        return

    hospitals_df = get_hospitals()

    col1, col2 = st.columns(2)
    with col1:
        st.subheader("등록된 병원 목록")

        if not hospitals_df.empty:
            st.dataframe(hospitals_df, hide_index=True, column_config={
                "id": None,
                "google_sheet_url": st.column_config.LinkColumn(display_text="시트 열기")
            })
        else:
            st.info("등록된 병원이 없습니다.")

        if st.button("목록 새로고침"):
            st.rerun()

    with col2:
        ##### 새 병원 등록 #####
        st.subheader("새 병원 등록")
        with st.form("hospital_form"):
            hospital_name = st.text_input("병원 이름", placeholder="병원 이름")
            submit_button = st.form_submit_button("병원 등록")

            if submit_button:
                success, message = create_hospital(hospital_name)
                if success:
                    st.success(message)
                    st.rerun()
                else:
                    st.error(message)

        ##### 병원 비활성화 #####
        st.subheader("병원 비활성화")

        if not hospitals_df.empty and 'is_active' in hospitals_df.columns:
            active_hospitals = hospitals_df[hospitals_df['is_active'] == True]
            if not active_hospitals.empty:
                hospital_to_inactivate = st.selectbox(
                    "비활성화할 병원 선택",
                    options=active_hospitals['id'].tolist(),
                    format_func=lambda x: f"{x} - {active_hospitals[active_hospitals['id'] == x]['hospital_name'].values[0]}"
                )
            else:
                st.info("활성 병원이 없습니다.")
                hospital_to_inactivate = None
        else:
            st.info("등록된 병원이 없습니다.")
            hospital_to_inactivate = None

        if hospital_to_inactivate and st.button("병원 비활성화", key="inactivate_hospital"):
            if st.session_state.get('confirm_inactivate') != hospital_to_inactivate:
                st.warning(f"정말로 이 병원을 비활성화 하시겠습니까? 다시 클릭하여 확인해주세요.")
                st.session_state['confirm_inactivate'] = hospital_to_inactivate
            else:
                success, message = inactivate_hospital(hospital_to_inactivate)
                if success:
                    st.success(message)
                    st.session_state.pop('confirm_inactivate', None)
                    st.rerun()
                else:
                    st.error(message)

        ##### 병원 활성화 #####
        st.subheader("병원 활성화")
        
        if not hospitals_df.empty and 'is_active' in hospitals_df.columns:
            inactive_hospitals = hospitals_df[hospitals_df['is_active'] == False]
            if not inactive_hospitals.empty:
                hospital_to_activate = st.selectbox(
                    "활성화할 병원 선택",
                    options=inactive_hospitals['id'].tolist(),
                    format_func=lambda x: f"{x} - {inactive_hospitals[inactive_hospitals['id'] == x]['hospital_name'].values[0]}"
                )
            else:
                st.info("비활성 병원이 없습니다.")
                hospital_to_activate = None
        else:
            st.info("등록된 병원이 없습니다.")
            hospital_to_activate = None

        if hospital_to_activate and st.button("병원 활성화", key="activate_hospitall"):
            if st.session_state.get('confirm_activate') != hospital_to_activate:
                st.warning("정말로 이 병원을 활성화 하시겠습니까? 다시 클릭하여 확인해주세요.")
                st.session_state['confirm_activate'] = hospital_to_activate
            else:
                success, message = activate_hospital(hospital_to_activate)
                if success:
                    st.success(message)
                    st.session_state.pop('confirm_activate', None)
                    st.rerun()
                else:
                    st.error(message)


if __name__ == "__main__":
    hospital_management()
