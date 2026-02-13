import streamlit as st

from utils.db_utils import init_postgresql_engine, run_query


def active_members():
    st.title("활성 병원 유저")

    st.subheader("연락처")

    engine, error = init_postgresql_engine(database="seye_dbt")

    if error:
        st.error(error)
        return

    query = """
    SELECT
        *
    FROM dbt.palette_current_hospital_active_members
    """
    df, error = run_query(engine, query)

    if error:
        st.error(error)
        return

    if df.empty:
        st.warning("데이터가 없습니다.")
        return

    st.dataframe(df, hide_index=True)


if __name__ == "__main__":
    active_members()
