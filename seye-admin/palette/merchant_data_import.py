import json
import pandas as pd
import re
import streamlit as st
from sqlalchemy import text

from utils.db_utils import init_postgresql_engine
from utils.gsheet_utils import get_sheet_data

# Google Sheets Configuration
SHEET_KEY = "1La0qKYPsUUx4zm4jVFyXAJ2sLXTO3lC0Qn2luldgsbk"
WORKSHEET_ID = "1650017193"


def process_schedule_id(schedule_text):
    """Extract schedule ID from text like '스케줄명 (123)'"""
    if pd.isna(schedule_text) or schedule_text == '':
        return 0

    # Extract number in parentheses
    match = re.search(r'\((\d+)\)', str(schedule_text))
    if match:
        return int(match.group(1))
    return 0


def process_coordinates(coord_text):
    """Split coordinate text and return latitude, longitude as floats"""
    if pd.isna(coord_text) or coord_text == '':
        return None, None

    try:
        parts = str(coord_text).split(',')
        if len(parts) == 2:
            lat = float(parts[0].strip())
            lng = float(parts[1].strip())
            return lat, lng
    except (ValueError, AttributeError):
        pass

    return None, None


def process_phone_number(phone_text):
    """Convert phone number from '82-2-501-0101' format to '+8225010101' format"""
    if pd.isna(phone_text) or phone_text == '':
        return None

    try:
        # Remove all dashes and add + prefix
        phone_str = str(phone_text).strip()
        phone_cleaned = phone_str.replace('-', '')
        if phone_cleaned and not phone_cleaned.startswith('+'):
            return '+' + phone_cleaned
        return phone_cleaned if phone_cleaned else None
    except (ValueError, AttributeError):
        return None


def transform_merchant_data(df):
    """Transform Google Sheets data to match database schema"""
    column_mapping = {
        "기본정보 - 상호 (한국어)": "title_ko",
        "기본정보 - 설명 (한국어)": "description_ko",
        "기본정보 - 상호 (영어)": "title_en",
        "기본정보 - 설명 (영어)": "description_en",
        "기본정보 - 상호 (중국어)": "title_zh",
        "기본정보 - 설명 (중국어)": "description_zh",
        "기본정보 - 상호 (일본어)": "title_ja",
        "기본정보 - 설명 (일본어)": "description_ja",
        "Google 연동 정보 -  구글맵 전화번호": "phone_number",
        "Google 연동 정보 -  구글맵 주소(한글)": "address_ko",
        "메일 발송 정보 - 이메일": "email",
        "Google 연동 정보 -  구글맵 홈페이지": "homepage",
        "메일 발송 정보 - 카카오 링크": "kakao_link",
        "메일 발송 정보 - 라인 링크": "line_link",
        "메일 발송 정보 - WhatsApp 링크": "whatsapp_link",
        "메일 발송 정보 - WeChat 링크": "wechat_link",
        "Google 연동 정보 -  구글맵 상호": "entity_name",
        "Google 연동 정보 -  구글맵 링크": "entity_maps_link",
        "Google 연동 정보 -  영문 주소": "address_en",
        "팔레트 연동 - 팔레트병원": "palette_hospital_id",
    }

    # Basic column mapping
    transformed = df.rename(columns=column_mapping)[list(column_mapping.values())]

    # Process phone number format conversion
    phone_col = "Google 연동 정보 -  구글맵 전화번호"
    if phone_col in df.columns:
        transformed["phone_number"] = df[phone_col].apply(process_phone_number)
        transformed["entity_telephone"] = df[phone_col].apply(process_phone_number)

    # Add duplicate columns
    homepage_col = "Google 연동 정보 -  구글맵 홈페이지"
    address_col = "Google 연동 정보 -  구글맵 주소(한글)"

    if homepage_col in df.columns:
        transformed["entity_url"] = df[homepage_col]
    if address_col in df.columns:
        transformed["entity_address"] = df[address_col]

    # Process coordinates
    coord_col = "Google 연동 정보 -  구글맵 위도, 경도"
    if coord_col in df.columns:
        coords = df[coord_col].apply(process_coordinates)
        transformed["entity_location_latitude"] = coords.apply(lambda x: x[0])
        transformed["entity_location_longitude"] = coords.apply(lambda x: x[1])

    # Process schedule_id
    schedule_col = "팔레트 연동 - 스케줄"
    if schedule_col in df.columns:
        transformed["schedule_id"] = df[schedule_col].apply(process_schedule_id)

    return transformed[(transformed["palette_hospital_id"].notna()) & (transformed["palette_hospital_id"] != '')]


def transform_service_data(df):
    """Transform Google Sheets service data to match database schema"""
    services_list = []

    # Extract palette_hospital_id
    palette_hospital_col = "팔레트 연동 - 팔레트병원"
    if palette_hospital_col not in df.columns:
        return pd.DataFrame()

    for _, row in df.iterrows():
        palette_hospital_id = row[palette_hospital_col]
        if pd.isna(palette_hospital_id) or palette_hospital_id == '':
            continue

        # Process services 1-20
        for i in range(1, 20):
            service_name_cols = {
                'ko': f"{i}. 서비스명 -  서비스명 (한국어)",
                'en': f"{i}. 서비스명 -  서비스명 (영어)",
                'ja': f"{i}. 서비스명 -  서비스명 (일본어)",
                'zh': f"{i}. 서비스명 -  서비스명 (중국어)"
            }

            service_category_cols = {
                'ko': f"{i}. 서비스 카테고리 -  카테고리 (한국어)",
                'en': f"{i}. 서비스 카테고리 -  카테고리 (영어)",
                'ja': f"{i}. 서비스 카테고리 -  카테고리 (일본어)",
                'zh': f"{i}. 서비스 카테고리 -  카테고리 (중국어)"
            }

            service_description_cols = {
                'ko': f"{i}. 서비스 설명 (한국어)",
                'en': f"{i}. 서비스 설명 (영어)",
                'ja': f"{i}. 서비스 설명 (일본어)",
                'zh': f"{i}. 서비스 설명 (중국어)"
            }

            # Check if Korean service name exists (primary indicator)
            ko_name_col = service_name_cols['ko']
            if ko_name_col not in df.columns or pd.isna(row[ko_name_col]) or row[ko_name_col] == '':
                continue

            # Build JSON objects for each field
            service_name = {}
            service_category = {}
            service_description = {}

            for lang in ['ko', 'en', 'ja', 'zh']:
                # Service name
                if service_name_cols[lang] in df.columns:
                    val = row[service_name_cols[lang]]
                    service_name[lang] = val if not pd.isna(val) and val != '' else None

                # Service category
                if service_category_cols[lang] in df.columns:
                    val = row[service_category_cols[lang]]
                    service_category[lang] = val if not pd.isna(val) and val != '' else None

                # Service description
                if service_description_cols[lang] in df.columns:
                    val = row[service_description_cols[lang]]
                    service_description[lang] = val if not pd.isna(val) and val != '' else None

            services_list.append({
                'palette_hospital_id': palette_hospital_id,
                'service_name': json.dumps(service_name, ensure_ascii=False),
                'service_category': json.dumps(service_category, ensure_ascii=False),
                'service_description': json.dumps(service_description, ensure_ascii=False),
                'rank': i
            })

    return pd.DataFrame(services_list)


def save_merchants_to_db(engine, df):
    """Save merchant data to PostgreSQL with upsert"""
    temp_table = 'temp_gsheet_merchants'

    # Insert data directly to temp table and perform upsert in one transaction
    with engine.begin() as conn:
        # Create temp table and insert data
        df.to_sql(temp_table, conn, if_exists='replace', index=False, method='multi')

        delete_sql = f"""
            DELETE FROM merchants where palette_hospital_id not in (
            select palette_hospital_id from {temp_table})
        """
        conn.execute(text(delete_sql))
        # Perform upsert from temp table
        upsert_sql = f"""
        INSERT INTO merchants (
            title_ko, description_ko, title_en, description_en,
            title_zh, description_zh, title_ja, description_ja,
            phone_number, address_ko, email, homepage,
            kakao_link, line_link, whatsapp_link, wechat_link,
            entity_name, entity_telephone, entity_url,
            entity_location_latitude, entity_location_longitude,
            entity_address, entity_maps_link, address_en,
            palette_hospital_id, schedule_id
        )
        SELECT
            title_ko, description_ko, title_en, description_en,
            title_zh, description_zh, title_ja, description_ja,
            phone_number, address_ko, email, homepage,
            kakao_link, line_link, whatsapp_link, wechat_link,
            entity_name, entity_telephone, entity_url,
            entity_location_latitude, entity_location_longitude,
            entity_address, entity_maps_link, address_en,
            palette_hospital_id, schedule_id
        FROM {temp_table}
        ON CONFLICT (palette_hospital_id) DO UPDATE SET
            title_ko = EXCLUDED.title_ko,
            description_ko = EXCLUDED.description_ko,
            title_en = EXCLUDED.title_en,
            description_en = EXCLUDED.description_en,
            title_zh = EXCLUDED.title_zh,
            description_zh = EXCLUDED.description_zh,
            title_ja = EXCLUDED.title_ja,
            description_ja = EXCLUDED.description_ja,
            phone_number = EXCLUDED.phone_number,
            address_ko = EXCLUDED.address_ko,
            email = EXCLUDED.email,
            homepage = EXCLUDED.homepage,
            kakao_link = EXCLUDED.kakao_link,
            line_link = EXCLUDED.line_link,
            whatsapp_link = EXCLUDED.whatsapp_link,
            wechat_link = EXCLUDED.wechat_link,
            entity_name = EXCLUDED.entity_name,
            entity_telephone = EXCLUDED.entity_telephone,
            entity_url = EXCLUDED.entity_url,
            entity_location_latitude = EXCLUDED.entity_location_latitude,
            entity_location_longitude = EXCLUDED.entity_location_longitude,
            entity_address = EXCLUDED.entity_address,
            entity_maps_link = EXCLUDED.entity_maps_link,
            address_en = EXCLUDED.address_en,
            schedule_id = EXCLUDED.schedule_id
        """

        result = conn.execute(text(upsert_sql))
        return result.rowcount


def save_services_to_db(engine, df):
    """Save service data to PostgreSQL with upsert"""
    if df.empty:
        return 0

    temp_table = 'temp_gsheet_services'

    with engine.begin() as conn:
        # Create temp table and insert data
        df.to_sql(temp_table, conn, if_exists='replace', index=False, method='multi')

        delete_sql = f"""
        DELETE FROM google_service_feed gsf USING merchants m
        WHERE gsf.merchant_id = m.id
        AND m.palette_hospital_id IN (SELECT DISTINCT palette_hospital_id FROM {temp_table})
        AND NOT EXISTS (
            SELECT 1 FROM {temp_table} ts
            WHERE ts.palette_hospital_id = m.palette_hospital_id
            AND ts.rank = gsf.rank
        )
        """
        conn.execute(text(delete_sql))

        # Perform upsert into google_service_feed table
        upsert_sql = f"""
        INSERT INTO google_service_feed (
            merchant_id, service_name, service_category, service_description, rank
        )
        SELECT
            m.id as merchant_id,
            s.service_name::jsonb,
            s.service_category::jsonb,
            s.service_description::jsonb,
            s.rank
        FROM {temp_table} s
        INNER JOIN merchants m ON m.palette_hospital_id = s.palette_hospital_id
        ON CONFLICT (merchant_id, rank) DO UPDATE SET
            service_name = EXCLUDED.service_name,
            service_category = EXCLUDED.service_category,
            service_description = EXCLUDED.service_description
        """

        result = conn.execute(text(upsert_sql))
        return result.rowcount


def merchant_data_import():
    st.title("Google Merchant & Service 데이터 가져오기")
    st.write("Google 시트에서 merchant와 서비스 데이터를 읽어와서 PostgreSQL에 저장합니다.")

    import_services = st.checkbox(
        "서비스 데이터 포함",
        value=True,
        help="체크하면 서비스 데이터도 함께 가져옵니다"
    )

    if st.button("데이터 미리보기", type="secondary"):
        try:
            with st.spinner("Google Sheets에서 데이터를 가져오는 중..."):
                raw_df = get_sheet_data(SHEET_KEY, WORKSHEET_ID)

                if raw_df is not None and len(raw_df) > 0:
                    st.success(f"✅ {len(raw_df)}개의 행을 가져왔습니다.")

                    # Transform merchant data
                    transformed_df = transform_merchant_data(raw_df)

                    # Transform service data if requested
                    service_df = pd.DataFrame()
                    if import_services:
                        service_df = transform_service_data(raw_df)

                    if len(transformed_df) > 0:
                        st.subheader("변환된 Merchant 데이터 미리보기")
                        st.write(f"팔레트 병원 ID가 있는 {len(transformed_df)}개 merchant가 처리됩니다.")
                        st.dataframe(transformed_df)

                        st.session_state['import_merchant_data'] = transformed_df

                        if import_services and len(service_df) > 0:
                            st.subheader("변환된 Service 데이터 미리보기")
                            st.write(f"{len(service_df)}개의 서비스가 처리됩니다.")
                            st.dataframe(service_df)
                            st.session_state['import_service_data'] = service_df
                        elif import_services:
                            st.warning("⚠️ 서비스 데이터가 없습니다.")

                    else:
                        st.warning("⚠️ 팔레트 병원 ID가 있는 merchant 데이터가 없습니다.")
                else:
                    st.error("데이터를 가져올 수 없습니다.")

        except Exception as e:
            st.error(f"오류가 발생했습니다: {str(e)}")

    # Import button
    if 'import_merchant_data' in st.session_state:
        st.divider()

        col1, col2 = st.columns([3, 1])
        with col1:
            message = "✅ Merchant 데이터가 준비되었습니다."
            if 'import_service_data' in st.session_state:
                message += " 서비스 데이터도 함께 저장됩니다."
            message += " 데이터베이스에 저장하시겠습니까?"
            st.write(message)
        with col2:
            if st.button("데이터 저장", type="primary"):
                try:
                    with st.spinner("데이터베이스에 저장 중..."):
                        engine, error_msg = init_postgresql_engine(database='reserve_with_google')

                        if error_msg:
                            st.error(f"데이터베이스 연결 실패: {error_msg}")
                            return

                        merchant_rows = save_merchants_to_db(engine, st.session_state['import_merchant_data'])
                        success_msg = f"✅ Merchant {merchant_rows}개 레코드가 성공적으로 저장되었습니다!"

                        service_rows = 0
                        if 'import_service_data' in st.session_state:
                            service_rows = save_services_to_db(engine, st.session_state['import_service_data'])
                            success_msg += f"\n서비스 {service_rows}개 레코드가 성공적으로 저장되었습니다!"

                        st.success(success_msg)

                        # Clear session state
                        if 'import_merchant_data' in st.session_state:
                            del st.session_state['import_merchant_data']
                        if 'import_service_data' in st.session_state:
                            del st.session_state['import_service_data']

                except Exception as e:
                    st.error(f"저장 중 오류가 발생했습니다: {str(e)}")


if __name__ == "__main__":
    merchant_data_import()
