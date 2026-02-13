import pandas as pd
import streamlit as st
from palette.google_merchants import get_merchants
from utils.db_utils import init_postgresql_engine, run_query

# Define columns
ALL_COLUMNS = ['id', 'merchant_id', 'service_name', 'service_category', 'service_description', 'rank']
LANGUAGES = ['ko', 'en', 'ja', 'zh']


def get_services(engine, hospital_id):
    if not hospital_id:
        return pd.DataFrame()
    query = '''SELECT s.id       as id,
                      s."name"   as name,
                      c."name"   as category,
                      s."weight" as weight
               FROM fdw_palette_prod__public.google_service s
                        left join fdw_palette_prod__public.google_category c on s."categoryId" = c.id
               WHERE s."hospitalId" = :hospital_id
               ORDER BY s."weight" ASC'''
    try:
        df, error = run_query(engine, query, params={"hospital_id": int(hospital_id)})
        if error:
            st.error(f"서비스 정보를 불러오는 데 실패했습니다: {error}")
            return pd.DataFrame()
        return df
    except Exception as e:
        st.error(f"서비스 정보를 불러오는 데 실패했습니다: {e}")
        return pd.DataFrame()


def google_service_feed():
    st.title("Google Service Feed 관리")
    dbt_engine, error = init_postgresql_engine(database="seye_dbt")

    if error:
        st.error(f"DB 연결 실패: {error}")
        return

    merchants_df = get_merchants(dbt_engine)
    if merchants_df.empty:
        st.warning("등록된 Merchant가 없습니다. 먼저 Merchant를 등록해주세요.")
        return

    merchant_options = merchants_df.set_index('hospitalId')['merchantName'].str.get('ko')
    selected_merchant_hospital_id = st.selectbox(
        "Merchant 선택",
        options=list(merchant_options.index),
        format_func=lambda x: f"{merchant_options[x]} (ID: {x})",
        index=None,
        placeholder="서비스를 관리할 Merchant를 선택하세요."
    )

    if selected_merchant_hospital_id:
        st.header(f"'{merchant_options[selected_merchant_hospital_id]}' 서비스 관리")

        st.subheader("등록된 서비스")
        services_df = get_services(dbt_engine, selected_merchant_hospital_id)

        if not services_df.empty:
            for i, row in services_df.iterrows():
                service_id = row['id']
                service_name_ko = (row.get('name') or {}).get('ko', 'N/A')
                service_category_ko = (row.get('category') or {}).get('ko', 'N/A')

                with st.container(border=True):
                    c1, c2, c3, c4, c5 = st.columns([2, 1.5, 0.5, 0.5, 0.5])
                    c1.write(f"**{service_name_ko}** (ID: {service_id})")
                    c2.write(f"**Category:** {service_category_ko}")
                    c3.write(f"**Rank:** {row['weight']}")
        else:
            st.info("이 Merchant에 등록된 서비스가 없습니다.")


if __name__ == "__main__":
    google_service_feed()
