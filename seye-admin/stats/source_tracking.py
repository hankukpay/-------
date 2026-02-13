import streamlit as st

from utils.db_utils import init_postgresql_engine, run_query


def source_tracking():
    st.title("유입경로")

    st.subheader("월별 유입경로")
    # seye_dbt 데이터베이스로 엔진 초기화
    engine, error = init_postgresql_engine(database="seye_dbt")

    if error:
        st.error(error)
        return

    # SQL 쿼리 파일 읽기
    try:
        with open("stats/source_tracking.sql", "r") as f:
            sql_query = f.read()
    except Exception as e:
        st.error(f"SQL 파일을 읽는 중 오류 발생: {str(e)}")
        return

    # 쿼리 실행
    df, error = run_query(engine, sql_query)

    if error:
        st.error(error)
        return

    if df.empty:
        st.warning("데이터가 없습니다.")
        return

    # 결과 표시
    st.dataframe(df)


# Streamlit 페이지 인식을 위한 항목
if __name__ == "__main__":
    source_tracking()
