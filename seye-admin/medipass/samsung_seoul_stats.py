import calendar
import datetime

import streamlit as st

from utils.db_utils import init_postgresql_engine, run_query


def samsung_seoul_stats():
    st.title("삼성서울병원 통계")

    st.subheader("월별 통계")
    engine, error = init_postgresql_engine(database="seye_dbt")

    if error:
        st.error(error)
        return

    selected_month = st.date_input(
        "조회할 달을 선택하세요",
        value=datetime.date.today().replace(day=1),
        min_value=datetime.date(2020, 1, 1),
        max_value=datetime.date.today(),
    )
    year = selected_month.year
    month = selected_month.month
    start_date = datetime.date(year, month, 1)
    end_day = calendar.monthrange(year, month)[1]
    end_date = datetime.date(year, month, end_day)

    st.markdown(f"* {start_date} - {end_date}")

    try:
        with open("medipass/samsung_seoul_stats.sql", "r") as f:
            sql = f.read()

        if st.button("통계 조회"):
            params = {"start_date": start_date, "end_date": end_date}
            with st.spinner("조회 중..."):
                df, error = run_query(engine, sql, params)
            if error:
                st.error(error)
                return
            st.dataframe(df)
    except Exception as e:
        st.error(f"조회 오류: {str(e)}")
        st.exception(e)


if __name__ == "__main__":
    samsung_seoul_stats()
