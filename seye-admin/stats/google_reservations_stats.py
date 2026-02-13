import datetime
from zoneinfo import ZoneInfo

import pandas as pd
import streamlit as st

from palette.google_merchants import get_palette_hospitals
from utils.db_utils import init_postgresql_engine, run_query

KST = ZoneInfo("Asia/Seoul")

FILTERED_RESERVATIONS_CTE = """
WITH filtered AS (
    SELECT *
    FROM public.reservations
    WHERE created_at >= :start_ts AND created_at < :end_ts
      AND (:hospital_ids IS NULL OR palette_hospital_id = ANY(:hospital_ids))
      AND UPPER(COALESCE(source, '')) = 'GOOGLE'
)
"""


def fetch_filter_options(engine):
    query = """
    SELECT
        ARRAY(SELECT DISTINCT palette_hospital_id FROM public.reservations ORDER BY palette_hospital_id) AS hospital_ids
    """
    df, error = run_query(engine, query)
    if error:
        st.error(error)
        return []
    if df is None or df.empty:
        return []

    row = df.iloc[0]
    hospital_ids = row.get("hospital_ids") or []

    hospital_ids = [int(h) for h in hospital_ids if h is not None]

    return hospital_ids


def run_filtered_query(engine, query, params):
    df, error = run_query(engine, FILTERED_RESERVATIONS_CTE + query, params)
    if error:
        st.error(error)
        return None
    return df


def reservations_stats():
    st.title("구글 예약 통계")
    st.caption("reserve_with_google.reservations 테이블 기반 (source = GOOGLE)")

    engine, error = init_postgresql_engine(database="reserve_with_google")
    if error:
        st.error(error)
        return

    dbt_engine, dbt_error = init_postgresql_engine(database="seye_dbt")
    hospital_names = {}
    if dbt_error:
        st.warning("팔레트 병원명을 불러오지 못했습니다. ID만 표시됩니다.")
    else:
        hospitals_df = get_palette_hospitals(dbt_engine)
        if hospitals_df is not None and not hospitals_df.empty:
            hospital_names = dict(zip(hospitals_df["hospital_id"], hospitals_df["name"]))

    hospital_ids = fetch_filter_options(engine)

    today = datetime.date.today()
    default_start = today - datetime.timedelta(days=365)

    with st.form("reservation_filters", border=True):
        date_range = st.date_input(
            "조회 기간 (생성 기준)",
            value=(default_start, today),
        )
        selected_hospitals = st.multiselect(
            "팔레트 병원 ID",
            options=hospital_ids,
            format_func=lambda x: f"{hospital_names.get(x, '이름 미확인')} (ID: {x})" if hospital_names else f"{x}",
            placeholder="병원 전체"
        )
        submitted = st.form_submit_button("조회")

    if isinstance(date_range, tuple):
        start_date, end_date = date_range
    else:
        st.error("조회 기간을 선택해주세요.")
        return

    if start_date > end_date:
        st.error("시작일이 종료일보다 늦을 수 없습니다.")
        return

    if not submitted:
        st.info("필터를 설정한 뒤 조회를 눌러 주세요.")
        return

    start_ts = datetime.datetime.combine(start_date, datetime.time.min, tzinfo=KST)
    end_ts = datetime.datetime.combine(end_date + datetime.timedelta(days=1), datetime.time.min, tzinfo=KST)

    params = {
        "start_ts": start_ts,
        "end_ts": end_ts,
        "hospital_ids": selected_hospitals or None,
    }

    summary_df = run_filtered_query(
        engine,
        """
        SELECT
            COUNT(*) AS total_reservations,
            COUNT(DISTINCT email) AS unique_appointees,
            COUNT(DISTINCT palette_hospital_id) AS hospital_count,
            COUNT(*) FILTER (WHERE status ILIKE 'confirm%') AS confirmed_count,
            COUNT(*) FILTER (WHERE status ILIKE 'request%') AS requested_count
        FROM filtered
        """,
        params,
    )

    if summary_df is not None and not summary_df.empty:
        summary = summary_df.iloc[0].fillna(0)
        metrics = st.columns(5)
        metrics[0].metric("총 예약", int(summary.get("total_reservations", 0)))
        metrics[1].metric("예약자 수", int(summary.get("unique_appointees", 0)))
        metrics[2].metric("병원 수", int(summary.get("hospital_count", 0)))
        metrics[3].metric("확정 예약", int(summary.get("confirmed_count", 0)))
        metrics[4].metric("요청 상태", int(summary.get("requested_count", 0)))
    else:
        st.warning("선택한 조건에 맞는 데이터가 없습니다.")
        return

    trend_df = run_filtered_query(
        engine,
        """
        SELECT date_trunc('day', created_at AT TIME ZONE 'Asia/Seoul') AS day_kst, COUNT(*) AS reservations
        FROM filtered
        GROUP BY 1
        ORDER BY 1
        """,
        params,
    )

    if trend_df is not None and not trend_df.empty:
        st.subheader("일자별 예약 추이")
        trend_df["day_kst"] = pd.to_datetime(trend_df["day_kst"])
        trend_df = trend_df.set_index("day_kst")
        st.line_chart(trend_df)

    if selected_hospitals:
        per_hospital_trend_df = run_filtered_query(
            engine,
            """
            SELECT
                palette_hospital_id,
                date_trunc('day', created_at AT TIME ZONE 'Asia/Seoul') AS day_kst,
                COUNT(*) AS reservations
            FROM filtered
            GROUP BY 1, 2
            ORDER BY 2, 1
            """,
            params,
        )

        if per_hospital_trend_df is not None and not per_hospital_trend_df.empty:
            st.subheader("병원별 일자 추이 비교")
            per_hospital_trend_df["day_kst"] = pd.to_datetime(per_hospital_trend_df["day_kst"])
            if hospital_names:
                per_hospital_trend_df["hospital_name"] = per_hospital_trend_df["palette_hospital_id"].map(
                    lambda x: hospital_names.get(x, f"ID {x}")
                )
                pivot_df = per_hospital_trend_df.pivot_table(
                    index="day_kst",
                    columns="hospital_name",
                    values="reservations",
                    aggfunc="sum",
                ).fillna(0)
            else:
                pivot_df = per_hospital_trend_df.pivot_table(
                    index="day_kst",
                    columns="palette_hospital_id",
                    values="reservations",
                    aggfunc="sum",
                ).fillna(0)
            st.line_chart(pivot_df)

    hospital_df = run_filtered_query(
        engine,
        """
        , hospital_base AS (
            SELECT
                palette_hospital_id,
                COUNT(*) AS reservations,
                COUNT(DISTINCT email) AS unique_appointees,
                COUNT(*) FILTER (WHERE UPPER(status) = 'CONFIRMED') AS confirmed_count,
                COUNT(*) FILTER (WHERE UPPER(status) = 'REQUESTED') AS requested_count,
                MIN(created_at AT TIME ZONE 'Asia/Seoul') AS first_created_at_kst,
                MAX(created_at AT TIME ZONE 'Asia/Seoul') AS last_created_at_kst
            FROM filtered
            GROUP BY palette_hospital_id
        )
        SELECT
            b.*
        FROM hospital_base b
        ORDER BY reservations DESC
        """,
        params,
    )

    if hospital_df is not None and not hospital_df.empty:
        st.subheader("병원별 현황")
        if hospital_names:
            hospital_df["hospital_name"] = hospital_df["palette_hospital_id"].map(lambda x: hospital_names.get(x))
            # Move the name next to ID for readability
            cols = ["palette_hospital_id", "hospital_name"] + [c for c in hospital_df.columns if c not in {"palette_hospital_id", "hospital_name"}]
            hospital_df = hospital_df[cols]
        st.dataframe(hospital_df, width="stretch")

    treatment_df = run_filtered_query(
        engine,
        """
        SELECT treatment AS treatment_name, COUNT(*) AS reservations
        FROM filtered f, LATERAL jsonb_array_elements_text(COALESCE(f.treatments, '[]'::jsonb)) AS treatment
        GROUP BY treatment
        ORDER BY reservations DESC
        LIMIT 30
        """,
        params,
    )

    if treatment_df is not None and not treatment_df.empty:
        st.subheader("시술 항목 TOP 30")
        st.dataframe(treatment_df, width="stretch")


if __name__ == "__main__":
    reservations_stats()
