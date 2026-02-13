import duckdb
import io
import pandas as pd
import plotly.express as px
import streamlit as st

from utils.permissions import verify_admin_access

@st.cache_data
def get_hospitals(_con):
    """Fetch hospital list from DuckDB."""
    return _con.query("SELECT DISTINCT hospital_name FROM dim_palette__hospitals ORDER BY hospital_name").df()


@st.cache_data
def get_data(_con, hospitals, start_date, end_date):
    """Fetch data from DuckDB and cache it."""
    if not hospitals:
        return pd.DataFrame()

    placeholders = ", ".join(["?"] * len(hospitals))

    # Add 1 day to end_date to make the range inclusive for timestamps
    end_date_param = pd.to_datetime(end_date) + pd.Timedelta(days=1)

    query_v2 = f"""
      select
          t1.encounter_id,
          t2.hospital_name,
          t5.appointment_at at time zone 'Asia/Seoul' as appointment_at_kst,
          t3.treatment_at at time zone 'Asia/Seoul'   as treatment_at_kst,
          t4.patient_name,
          t4.patient_birth_date,
          extract(year from t3.age_at_visit)          as age_at_visit,
          t4.patient_gender,
          t6.member_name                              as doctor_name,
          t7.visit_purpose_name,
          t3.is_first_visit,
          t1.total_charge,
          t1.insurer_charge,
          t1.subsidy_charge,
          t1.patient_charge_after_point_deduction as patient_charge,
          t1.patient_payment_amount,
          t1.patient_discount_amount,
          t1.patient_prepayment_deduction,
          t1.patient_balance,
          t1.net_revenue,
          t1.collected_amount
      from fct_palette__payments t1
      left join dim_palette__hospitals t2 on t1.hospital_id = t2.hospital_id
      left join dim_palette__encounters t3 on t1.encounter_id = t3.encounter_id and t3.deleted_at is null
      left join dim_palette__patients t4 on t1.patient_id = t4.patient_id and t4.deleted_at is null
      left join dim_palette__plans t5 on t1.encounter_id = t5.encounter_id and t5.deleted_at is null
      left join dim_palette__hospital_members t6 on t3.doctor_member_id = t6.hospital_member_id
      left join dim_palette__visit_purposes t7 on t3.purpose_of_visit_id = t7.visit_purpose_id
      where
          t2.hospital_name IN ({placeholders})
          and t3.treatment_at >= ? and t3.treatment_at < ?
    """

    params = hospitals + [start_date, end_date_param]
    df = _con.execute(query_v2, params).df()
    df['treatment_at_kst'] = pd.to_datetime(df['treatment_at_kst'])
    return df


@st.cache_data
def get_aggregated_tag_data(_con, hospitals, start_date, end_date, filter_type):
    """Fetch and pre-aggregate tag revenue data from DuckDB."""
    if not hospitals:
        return pd.DataFrame()

    placeholders = ", ".join(["?"] * len(hospitals))
    end_date_param = pd.to_datetime(end_date) + pd.Timedelta(days=1)

    time_bucket_expr = "date_trunc('day', treatment_at_kst)" if filter_type == "월별" else "date_trunc('month', treatment_at_kst)"

    query = f"""
    WITH base_payments AS (
        SELECT
            p.encounter_id,
            p.patient_id,
            p.net_revenue,
            h.hospital_name,
            e.treatment_at at time zone 'Asia/Seoul' as treatment_at_kst,
            COALESCE(e.tag_fulls_by_top_level, []) as encounter_tag_fulls_by_top_level,
            COALESCE(pt.tag_fulls_by_top_level, []) as patient_tag_fulls_by_top_level
        FROM fct_palette__payments p
        JOIN dim_palette__hospitals h ON p.hospital_id = h.hospital_id
        JOIN dim_palette__encounters e ON p.encounter_id = e.encounter_id
        LEFT JOIN dim_palette__patients pt
            ON p.hospital_id = pt.hospital_id
            AND p.patient_id = pt.patient_id
        WHERE h.hospital_name IN ({placeholders})
          AND e.treatment_at >= ? AND e.treatment_at < ?
          AND e.deleted_at IS NULL
    ),
    patient_tags AS (
        SELECT
            '환자' as tag_source,
            bp.encounter_id,
            bp.net_revenue,
            bp.hospital_name,
            bp.treatment_at_kst,
            tag_struct.top_level as tag_category,
            tag_full
        FROM base_payments bp
        CROSS JOIN UNNEST(bp.patient_tag_fulls_by_top_level) AS t(tag_struct)
        CROSS JOIN UNNEST(tag_struct.tag_fulls) AS u(tag_full)
    ),
    encounter_tags AS (
        SELECT
            '접수' as tag_source,
            bp.encounter_id,
            bp.net_revenue,
            bp.hospital_name,
            bp.treatment_at_kst,
            tag_struct.top_level as tag_category,
            tag_full
        FROM base_payments bp
        CROSS JOIN UNNEST(bp.encounter_tag_fulls_by_top_level) AS t(tag_struct)
        CROSS JOIN UNNEST(tag_struct.tag_fulls) AS u(tag_full)
    ),
    all_tags_raw AS (
        SELECT * FROM patient_tags
        UNION ALL
        SELECT * FROM encounter_tags
    ),
    distinct_cat_tags AS (
        SELECT DISTINCT encounter_id, tag_source, hospital_name, tag_category, net_revenue
        FROM all_tags_raw
        WHERE tag_category IS NOT NULL
    ),
    distinct_full_tags AS (
        SELECT DISTINCT encounter_id, tag_source, hospital_name, treatment_at_kst, tag_category, tag_full, net_revenue
        FROM all_tags_raw
        WHERE tag_category IS NOT NULL AND tag_full IS NOT NULL
    ),
    cat_revenue AS (
        SELECT
            tag_source, hospital_name, tag_category,
            'category_total' as agg_level,
            NULL as tag_full,
            NULL::TIMESTAMP as time_bucket,
            SUM(net_revenue) as net_revenue
        FROM distinct_cat_tags GROUP BY 1, 2, 3
    ),
    tag_full_revenue AS (
        SELECT
            tag_source, hospital_name, tag_category,
            'tag_full_total' as agg_level,
            tag_full,
            NULL::TIMESTAMP as time_bucket,
            SUM(net_revenue) as net_revenue
        FROM distinct_full_tags GROUP BY 1, 2, 3, 5
    ),
    tag_trend_revenue AS (
        SELECT
            tag_source, hospital_name, tag_category,
            'tag_trend' as agg_level,
            tag_full,
            {time_bucket_expr} as time_bucket,
            SUM(net_revenue) as net_revenue
        FROM distinct_full_tags GROUP BY 1, 2, 3, 5, 6
    )
    SELECT * FROM cat_revenue
    UNION ALL
    SELECT * FROM tag_full_revenue
    UNION ALL
    SELECT * FROM tag_trend_revenue
    """
    params = hospitals + [start_date, end_date_param]
    df = _con.execute(query, params).df()
    return df


@st.cache_data
def get_pivoted_tags(_con, encounter_ids):
    """Fetch and pivot tags for given encounter IDs."""
    if not encounter_ids:
        return pd.DataFrame()

    # Convert list to tuple for caching
    encounter_ids_tuple = tuple(encounter_ids)
    placeholders = ", ".join(["?"] * len(encounter_ids_tuple))

    query = f"""
    WITH encounter_base AS (
        SELECT
            encounter_id,
            hospital_id,
            patient_id,
            COALESCE(tag_fulls_by_top_level, []) as encounter_tag_fulls_by_top_level
        FROM dim_palette__encounters
        WHERE encounter_id IN ({placeholders})
          AND deleted_at IS NULL
    ),
    patient_base AS (
        SELECT
            patient_id,
            hospital_id,
            COALESCE(tag_fulls_by_top_level, []) as patient_tag_fulls_by_top_level
        FROM dim_palette__patients
        WHERE patient_id IN (SELECT DISTINCT patient_id FROM encounter_base)
    ),
    encounter_tags AS (
        SELECT
            e.encounter_id,
            tag_struct.top_level as tag_category,
            tag_full
        FROM encounter_base e
        CROSS JOIN UNNEST(e.encounter_tag_fulls_by_top_level) AS t(tag_struct)
        CROSS JOIN UNNEST(tag_struct.tag_fulls) AS u(tag_full)
    ),
    patient_tags AS (
        SELECT
            e.encounter_id,
            tag_struct.top_level as tag_category,
            tag_full
        FROM encounter_base e
        INNER JOIN patient_base p
            ON e.hospital_id = p.hospital_id
            AND e.patient_id = p.patient_id
        CROSS JOIN UNNEST(p.patient_tag_fulls_by_top_level) AS t(tag_struct)
        CROSS JOIN UNNEST(tag_struct.tag_fulls) AS u(tag_full)
    ),
    all_tags_raw AS (
        SELECT * FROM encounter_tags
        UNION ALL
        SELECT * FROM patient_tags
    )
    SELECT
        encounter_id,
        tag_category,
        array_agg(DISTINCT tag_full ORDER BY tag_full) as tags
    FROM all_tags_raw
    WHERE tag_category IS NOT NULL AND tag_full IS NOT NULL
    GROUP BY encounter_id, tag_category
    """

    params = list(encounter_ids_tuple)
    tags_df = _con.execute(query, params).df()
    if tags_df.empty:
        return pd.DataFrame()

    pivoted_tags = tags_df.pivot(index='encounter_id', columns='tag_category', values='tags')
    return pivoted_tags


def palette_revenue_stats():
    """Main function to display the revenue statistics dashboard."""
    verify_admin_access()

    st.title("병원 매출 통계 대시보드")

    try:
        con = duckdb.connect(database='/data/weavr_dbt_ducklake/dbt_pipe.duckdb', read_only=True)
        con.execute('USE dbt_pipe.dbt_dev_mart')
    except Exception as e:
        st.error(f"DB 연결에 실패했습니다: {e}")
        return

    color_sequence = px.colors.qualitative.Vivid

    def update_fig_layout(fig, title_text):
        fig.update_layout(
            title=dict(text=title_text, x=0.5, font=dict(size=22, family="Arial, sans-serif")),
            template="plotly_white",
            plot_bgcolor='rgba(0,0,0,0)',
            paper_bgcolor='rgba(0,0,0,0)',
            legend=dict(
                orientation="h",
                yanchor="bottom",
                y=1.02,
                xanchor="right",
                x=1,
                font=dict(size=12)
            ),
            font=dict(
                family="sans-serif",
                size=12,
                color="#333"
            ),
            margin=dict(l=60, r=40, t=100, b=40),
        )
        fig.update_xaxes(showgrid=False, zeroline=False, tickfont=dict(size=12))
        fig.update_yaxes(showgrid=True, gridwidth=1, gridcolor='LightGray', zeroline=False, tickfont=dict(size=12))
        return fig

    st.sidebar.title("필터")
    hospitals_df = get_hospitals(con)
    hospital_list = hospitals_df['hospital_name'].tolist()

    selected_hospitals = st.sidebar.multiselect(
        "병원 선택",
        options=hospital_list,
        default=hospital_list[:1]
    )

    facet_by_hospital = False
    if len(selected_hospitals) > 1:
        facet_by_hospital = st.sidebar.checkbox("병원별로 나눠보기", value=False)

    st.sidebar.header("기간 필터")
    filter_type = st.sidebar.radio(
        "필터 유형",
        ["기간 선택", "연도별", "월별"]
    )

    today_dt = pd.to_datetime('today')
    today = today_dt.date()

    if filter_type == "연도별":
        current_year = today.year
        selected_year = st.sidebar.selectbox("연도", range(current_year, current_year - 10, -1))
        start_date = pd.to_datetime(f"{selected_year}-01-01").date()
        end_date = pd.to_datetime(f"{selected_year}-12-31").date()
    elif filter_type == "월별":
        current_year = today.year
        col1, col2 = st.sidebar.columns(2)
        selected_year = col1.selectbox("연도", range(current_year, current_year - 10, -1), key="year_for_month")
        selected_month = col2.selectbox("월", range(1, 13), index=today.month - 1, key="month_for_month")
        start_of_month = pd.to_datetime(f"{selected_year}-{selected_month}-01")
        start_date = start_of_month.date()
        end_date = (start_of_month + pd.offsets.MonthEnd(1)).date()
    else:  # "기간 선택"
        two_years_ago = (today_dt - pd.DateOffset(years=2)).date()
        date_range = st.sidebar.date_input(
            "조회 기간",
            value=(two_years_ago, today),
            min_value=(today_dt - pd.DateOffset(years=10)).date(),
            max_value=today,
            format="YYYY.MM.DD"
        )
        if len(date_range) != 2:
            st.warning("시작일과 종료일을 모두 선택해주세요.")
            con.close()
            return
        start_date, end_date = date_range

    if not selected_hospitals:
        st.warning("병원을 선택해주세요.")
        con.close()
        return

    df = get_data(con, selected_hospitals, start_date, end_date)

    if df.empty:
        st.warning("데이터가 없습니다.")
        con.close()
        return

    bins = [0, 19, 29, 39, 49, 59, 120]
    labels = ['10대 이하', '20대', '30대', '40대', '50대', '60대 이상']
    df['age_group'] = pd.cut(df['age_at_visit'], bins=bins, labels=labels, right=True)

    st.header("요약")
    total_revenue = df['net_revenue'].sum()
    total_encounters = len(df)
    unique_patients = df['patient_name'].nunique()
    avg_revenue_per_visit = total_revenue / total_encounters if total_encounters > 0 else 0
    total_discount = df['patient_discount_amount'].sum()

    st.markdown("""
    <style>
    div[data-testid="metric-container"] {
        background-color: #FFFFFF;
        border: 1px solid #E0E0E0;
        border-radius: 10px;
        padding: 20px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.04);
        transition: all 0.3s ease-in-out;
    }
    div[data-testid="metric-container"]:hover {
        box-shadow: 0 6px 12px rgba(0,0,0,0.08);
        transform: translateY(-2px);
    }
    </style>
    """, unsafe_allow_html=True)

    col1, col2, col3, col4, col5 = st.columns(5)
    col1.metric("총 매출", f"₩{total_revenue:,.0f}")
    col2.metric("총 방문 수", f"{total_encounters:,}")
    col3.metric("순 방문자 수", f"{unique_patients:,}")
    col4.metric("방문당 평균 매출", f"₩{avg_revenue_per_visit:,.0f}")
    col5.metric("총 할인액", f"₩{total_discount:,.0f}")

    if filter_type == "월별":
        st.header("일별 매출")
        df['day'] = df['treatment_at_kst'].dt.date
        if facet_by_hospital:
            daily_revenue = df.groupby(['day', 'hospital_name'])['net_revenue'].sum().reset_index()
            fig_revenue = px.line(daily_revenue, x='day', y='net_revenue', color='hospital_name',
                                  color_discrete_sequence=color_sequence)
        else:
            daily_revenue = df.groupby('day')['net_revenue'].sum().reset_index()
            fig_revenue = px.line(daily_revenue, x='day', y='net_revenue', color_discrete_sequence=color_sequence)
        fig_revenue = update_fig_layout(fig_revenue, "일별 매출 추이")
    else:
        st.header("월별 매출")
        df['month'] = df['treatment_at_kst'].dt.to_period('M').astype(str)
        if facet_by_hospital:
            monthly_revenue = df.groupby(['month', 'hospital_name'])['net_revenue'].sum().reset_index()
            fig_revenue = px.line(monthly_revenue, x='month', y='net_revenue', color='hospital_name',
                                  color_discrete_sequence=color_sequence)
        else:
            monthly_revenue = df.groupby('month')['net_revenue'].sum().reset_index()
            fig_revenue = px.line(monthly_revenue, x='month', y='net_revenue', color_discrete_sequence=color_sequence)
        fig_revenue = update_fig_layout(fig_revenue, "월별 매출 추이")
    st.plotly_chart(fig_revenue, use_container_width=True)

    st.header("의사별 매출")
    if facet_by_hospital:
        doctor_revenue = df.groupby(['hospital_name', 'doctor_name'])['net_revenue'].sum().sort_values(
            ascending=False).reset_index()
        fig_doctor_revenue = px.bar(doctor_revenue, x='doctor_name', y='net_revenue', facet_col='hospital_name',
                                    color_discrete_sequence=color_sequence)
        fig_doctor_revenue.update_xaxes(matches=None)
    else:
        doctor_revenue = df.groupby('doctor_name')['net_revenue'].sum().sort_values(ascending=False).reset_index()
        fig_doctor_revenue = px.bar(doctor_revenue, x='doctor_name', y='net_revenue',
                                    color_discrete_sequence=color_sequence)
    fig_doctor_revenue = update_fig_layout(fig_doctor_revenue, "의사별 매출")
    st.plotly_chart(fig_doctor_revenue, use_container_width=True)

    st.header("신규/재방문 분석")
    df['visit_type'] = df['is_first_visit'].map({True: '신규', False: '재방문'})

    col1, col2 = st.columns(2)
    with col1:
        st.subheader("방문 횟수")
        title = "신규/재방문 비율 (방문 횟수)"
        if facet_by_hospital:
            visit_counts = df.groupby(['hospital_name', 'visit_type']).size().reset_index(name='counts')
            fig_visit_counts = px.pie(visit_counts, names='visit_type', values='counts', facet_col='hospital_name',
                                      color_discrete_sequence=color_sequence)
            fig_visit_counts.update_xaxes(matches=None)
        else:
            visit_counts = df['visit_type'].value_counts().reset_index()
            fig_visit_counts = px.pie(visit_counts, names='visit_type', values='count',
                                      color_discrete_sequence=color_sequence)
        fig_visit_counts = update_fig_layout(fig_visit_counts, title)
        fig_visit_counts.update_traces(textposition='inside', textinfo='percent+label')
        st.plotly_chart(fig_visit_counts, use_container_width=True)

    with col2:
        st.subheader("매출액")
        if facet_by_hospital:
            visit_revenue = df.groupby(['hospital_name', 'visit_type'])['net_revenue'].sum().reset_index()
            fig_visit_revenue = px.bar(visit_revenue, x='visit_type', y='net_revenue', color='visit_type',
                                       facet_col='hospital_name', color_discrete_sequence=color_sequence)
            fig_visit_revenue.update_xaxes(matches=None)
        else:
            visit_revenue = df.groupby('visit_type')['net_revenue'].sum().reset_index()
            fig_visit_revenue = px.bar(visit_revenue, x='visit_type', y='net_revenue', color='visit_type',
                                       color_discrete_sequence=color_sequence)
        fig_visit_revenue = update_fig_layout(fig_visit_revenue, "신규/재방문 매출")
        st.plotly_chart(fig_visit_revenue, use_container_width=True)

    st.header("방문 목적별 분석")
    if facet_by_hospital:
        for hospital in selected_hospitals:
            st.subheader(f"{hospital} 방문 목적별 분석")
            hospital_df = df[df['hospital_name'] == hospital]
            visit_purpose_revenue = hospital_df.groupby('visit_purpose_name')['net_revenue'].sum().sort_values(
                ascending=False).reset_index()
            if not visit_purpose_revenue.empty and visit_purpose_revenue['net_revenue'].sum() > 0:
                title = f"{hospital} 방문 목적별 매출 비중"
                fig_visit_purpose = px.pie(visit_purpose_revenue, names='visit_purpose_name', values='net_revenue',
                                           color_discrete_sequence=color_sequence)
                fig_visit_purpose = update_fig_layout(fig_visit_purpose, title)
                fig_visit_purpose.update_traces(textposition='inside', textinfo='percent+label')
                st.plotly_chart(fig_visit_purpose, use_container_width=True)
            else:
                st.write(f"{hospital}: 관련 데이터가 없습니다.")
    else:
        visit_purpose_revenue = df.groupby('visit_purpose_name')['net_revenue'].sum().sort_values(
            ascending=False).reset_index()
        title = "방문 목적별 매출 비중"
        fig_visit_purpose = px.pie(visit_purpose_revenue, names='visit_purpose_name', values='net_revenue',
                                   color_discrete_sequence=color_sequence)
        fig_visit_purpose = update_fig_layout(fig_visit_purpose, title)
        fig_visit_purpose.update_traces(textposition='inside', textinfo='percent+label')
        st.plotly_chart(fig_visit_purpose, use_container_width=True)

    st.header("성별 매출 분석")
    df['gender'] = df['patient_gender'].map({'MALE': '남성', 'FEMALE': '여성', 'M': '남성', 'F': '여성'}).fillna('정보 없음')
    title = "성별 매출 비중"
    if facet_by_hospital:
        gender_revenue = df.groupby(['hospital_name', 'gender'])['net_revenue'].sum().reset_index()
        fig_gender_revenue = px.pie(gender_revenue, names='gender', values='net_revenue', facet_col='hospital_name',
                                    color_discrete_sequence=color_sequence)
        fig_gender_revenue.update_xaxes(matches=None)
    else:
        gender_revenue = df.groupby('gender')['net_revenue'].sum().reset_index()
        fig_gender_revenue = px.pie(gender_revenue, names='gender', values='net_revenue',
                                    color_discrete_sequence=color_sequence)
    fig_gender_revenue = update_fig_layout(fig_gender_revenue, title)
    fig_gender_revenue.update_traces(textposition='inside', textinfo='percent+label')
    st.plotly_chart(fig_gender_revenue, use_container_width=True)

    st.header("연령대별 매출 분석")
    age_group_order = ['10대 이하', '20대', '30대', '40대', '50대', '60대 이상']
    df['age_group'] = pd.Categorical(df['age_group'], categories=age_group_order, ordered=True)

    if filter_type == "월별":
        title = "일별 연령대별 매출 추이"
        if facet_by_hospital:
            age_revenue = df.groupby(['day', 'hospital_name', 'age_group'], observed=False)['net_revenue'].sum().reset_index()
            fig_age_revenue = px.line(age_revenue, x='day', y='net_revenue', color='age_group',
                                      facet_col='hospital_name',
                                      category_orders={"age_group": age_group_order},
                                      color_discrete_sequence=color_sequence)
            fig_age_revenue.update_xaxes(matches=None)
        else:
            age_revenue = df.groupby(['day', 'age_group'], observed=False)['net_revenue'].sum().reset_index()
            fig_age_revenue = px.line(age_revenue, x='day', y='net_revenue', color='age_group',
                                      category_orders={"age_group": age_group_order},
                                      color_discrete_sequence=color_sequence)
    else:
        title = "월별 연령대별 매출 추이"
        if facet_by_hospital:
            age_revenue = df.groupby(['month', 'hospital_name', 'age_group'], observed=False)['net_revenue'].sum().reset_index()
            fig_age_revenue = px.line(age_revenue, x='month', y='net_revenue', color='age_group',
                                      facet_col='hospital_name',
                                      category_orders={"age_group": age_group_order},
                                      color_discrete_sequence=color_sequence)
            fig_age_revenue.update_xaxes(matches=None)
        else:
            age_revenue = df.groupby(['month', 'age_group'], observed=False)['net_revenue'].sum().reset_index()
            fig_age_revenue = px.line(age_revenue, x='month', y='net_revenue', color='age_group',
                                      category_orders={"age_group": age_group_order},
                                      color_discrete_sequence=color_sequence)

    if not age_revenue.empty:
        fig_age_revenue = update_fig_layout(fig_age_revenue, title)
        st.plotly_chart(fig_age_revenue, use_container_width=True)
    else:
        st.write("연령대별 데이터가 없습니다.")

    st.header("태그별 매출 분석")
    tag_df = get_aggregated_tag_data(con, selected_hospitals, start_date, end_date, filter_type)

    if not tag_df.empty:
        tag_source_options = sorted(tag_df['tag_source'].unique())
        if tag_source_options:
            tag_source_filter = st.radio("태그 종류", options=tag_source_options, horizontal=True)

            filtered_tag_df = tag_df[tag_df['tag_source'] == tag_source_filter]

            if not filtered_tag_df.empty:
                # by category
                st.subheader(f"{tag_source_filter} 태그 카테고리별 매출")
                tag_cat_revenue = filtered_tag_df[filtered_tag_df['agg_level'] == 'category_total']
                if facet_by_hospital:
                    fig_tag_cat = px.bar(tag_cat_revenue, x='tag_category', y='net_revenue', facet_col='hospital_name',
                                         color='tag_category', color_discrete_sequence=color_sequence)
                    fig_tag_cat.update_xaxes(matches=None)
                else:
                    tag_cat_revenue_agg = tag_cat_revenue.groupby('tag_category')['net_revenue'].sum().reset_index().sort_values(
                        'net_revenue', ascending=False)
                    fig_tag_cat = px.bar(tag_cat_revenue_agg, x='tag_category', y='net_revenue', color='tag_category',
                                         color_discrete_sequence=color_sequence)

                fig_tag_cat = update_fig_layout(fig_tag_cat, f"{tag_source_filter} 태그 카테고리별 매출")
                st.plotly_chart(fig_tag_cat, use_container_width=True)

                # by tag full, with category selector
                st.subheader(f"{tag_source_filter} 태그별 상세 매출")
                tag_full_rev_df = filtered_tag_df[filtered_tag_df['agg_level'] == 'tag_full_total']
                categories = ['전체'] + sorted(tag_full_rev_df['tag_category'].dropna().unique().tolist())
                selected_category = st.selectbox("카테고리 선택", options=categories,
                                                 key=f"tag_cat_select_{tag_source_filter}")

                if selected_category == '전체':
                    tags_to_show_df = tag_full_rev_df
                else:
                    tags_to_show_df = tag_full_rev_df[tag_full_rev_df['tag_category'] == selected_category]

                if not tags_to_show_df.empty:
                    if facet_by_hospital:
                        tag_full_revenue = tags_to_show_df.sort_values('net_revenue', ascending=False)
                        fig_tag_full = px.bar(tag_full_revenue, x='tag_full', y='net_revenue',
                                              facet_col='hospital_name', color='tag_full',
                                              color_discrete_sequence=color_sequence)
                        fig_tag_full.update_xaxes(matches=None)
                    else:
                        tag_full_revenue = tags_to_show_df.groupby('tag_full')[
                            'net_revenue'].sum().reset_index().sort_values('net_revenue', ascending=False)
                        fig_tag_full = px.bar(tag_full_revenue, x='tag_full', y='net_revenue', color='tag_full',
                                              color_discrete_sequence=color_sequence)

                    fig_tag_full = update_fig_layout(fig_tag_full, f"{tag_source_filter} 태그별 매출 ({selected_category})")
                    st.plotly_chart(fig_tag_full, use_container_width=True)
                else:
                    st.write("선택된 카테고리에 대한 태그 데이터가 없습니다.")

                st.subheader(f"{tag_source_filter} 태그 매출 추이")
                trend_categories = sorted(filtered_tag_df['tag_category'].dropna().unique().tolist())
                if trend_categories:
                    selected_trend_category = st.selectbox(
                        "추이를 보고싶은 카테고리 선택",
                        options=trend_categories,
                        key=f"tag_trend_select_{tag_source_filter}"
                    )

                    if selected_trend_category:
                        trend_df = filtered_tag_df[
                            (filtered_tag_df['agg_level'] == 'tag_trend') &
                            (filtered_tag_df['tag_category'] == selected_trend_category)
                            ]

                        if not trend_df.empty:
                            x_axis = 'time_bucket'
                            if filter_type == "월별":
                                title = f"일별 '{selected_trend_category}' 태그 매출 추이"
                            else:
                                title = f"월별 '{selected_trend_category}' 태그 매출 추이"

                            if facet_by_hospital:
                                trend_revenue = trend_df
                                if tag_source_filter == '접수':
                                    fig_tag_trend = px.bar(trend_revenue, x=x_axis, y='net_revenue', color='tag_full',
                                                            facet_col='hospital_name',
                                                            color_discrete_sequence=color_sequence)
                                else:
                                    fig_tag_trend = px.line(trend_revenue, x=x_axis, y='net_revenue', color='tag_full',
                                                            facet_col='hospital_name',
                                                            color_discrete_sequence=color_sequence)
                                fig_tag_trend.update_xaxes(matches=None)
                            else:
                                trend_revenue = trend_df.groupby([x_axis, 'tag_full'])['net_revenue'].sum().reset_index()
                                if tag_source_filter == '접수':
                                    fig_tag_trend = px.bar(trend_revenue, x=x_axis, y='net_revenue', color='tag_full',
                                                            color_discrete_sequence=color_sequence)
                                else:
                                    fig_tag_trend = px.line(trend_revenue, x=x_axis, y='net_revenue', color='tag_full',
                                                            color_discrete_sequence=color_sequence)

                            fig_tag_trend = update_fig_layout(fig_tag_trend, title)
                            st.plotly_chart(fig_tag_trend, use_container_width=True)
                        else:
                            st.write("선택된 카테고리에 대한 데이터가 없습니다.")
            else:
                st.write(f"{tag_source_filter} 태그 데이터가 없습니다.")
    else:
        st.write("태그 데이터가 없습니다.")

    st.header("상세 데이터")
    encounter_ids = df['encounter_id'].unique().tolist()
    if encounter_ids:
        pivoted_tags_df = get_pivoted_tags(con, encounter_ids)
        if not pivoted_tags_df.empty:
            df = pd.merge(df, pivoted_tags_df, left_on='encounter_id', right_index=True, how='left')

    st.dataframe(df)

    buffer = io.BytesIO()
    df.to_csv(buffer, index=False)
    st.download_button(
        label="Download data as CSV",
        data=buffer.getvalue(),
        file_name="palette_hospital_stats.csv",
        mime="text/csv",
    )

    con.close()


if __name__ == "__main__":
    palette_revenue_stats()
