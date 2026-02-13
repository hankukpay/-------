from __future__ import annotations

import calendar
from datetime import date, datetime, time, timedelta, timezone

import streamlit as st

from app.exporting.constants import KST


def _subtract_months(value: date, months: int) -> date:
    total_months = (value.year * 12 + (value.month - 1)) - int(months)
    year, month_zero_based = divmod(total_months, 12)
    month = month_zero_based + 1
    day = min(value.day, calendar.monthrange(year, month)[1])
    return date(year, month, day)


def _month_start(value: date) -> date:
    return date(value.year, value.month, 1)


def _previous_month_range(today: date) -> tuple[date, date]:
    first_of_this_month = _month_start(today)
    last_of_prev_month = first_of_this_month - timedelta(days=1)
    start = date(last_of_prev_month.year, last_of_prev_month.month, 1)
    end = date(last_of_prev_month.year, last_of_prev_month.month, last_of_prev_month.day)
    return start, end


def render_period_and_preview_limit_filters(
    *,
    dataset_key: str,
    rolling_months: int = 3,
    preview_limit_default: int = 200,
    preview_limit_min: int = 10,
    preview_limit_max: int = 5000,
    preview_limit_step: int = 50,
) -> tuple[datetime, datetime, int]:
    today = datetime.now(KST).date()
    period = st.selectbox(
        '기간',
        options=(
            f'최근 {rolling_months}개월(롤링)',
            '이번 달',
            '지난 달',
            '기간 선택',
        ),
        key=f'obt_export:{dataset_key}:period',
    )

    if period == '이번 달':
        start_date, end_date = _month_start(today), today
    elif period == '지난 달':
        start_date, end_date = _previous_month_range(today)
    elif period == '기간 선택':
        default_range = (_subtract_months(today, rolling_months), today)
        selected = st.date_input(
            '기간 선택',
            value=default_range,
            max_value=today,
            key=f'obt_export:{dataset_key}:custom_range',
        )
        if isinstance(selected, tuple) and len(selected) == 2:
            start_date, end_date = selected
        else:
            start_date, end_date = default_range
    else:
        start_date, end_date = _subtract_months(today, rolling_months), today

    start_date = date.fromisoformat(str(start_date))
    end_date = date.fromisoformat(str(end_date))

    if start_date > end_date:
        st.error('기간이 올바르지 않습니다. 시작일이 종료일보다 늦습니다.')
        st.stop()

    preview_limit = int(
        st.number_input(
            '미리보기 행 제한',
            min_value=int(preview_limit_min),
            max_value=int(preview_limit_max),
            value=int(preview_limit_default),
            step=int(preview_limit_step),
            key=f'obt_export:{dataset_key}:preview_limit',
            help='미리보기는 제한된 행만 조회합니다. CSV/XLSX는 전체 행을 생성합니다.',
        )
    )

    st.caption(f'조회 기간: {start_date.isoformat()} ~ {end_date.isoformat()}')
    st.caption(f'미리보기 제한: {preview_limit:,}행')

    utc = timezone.utc
    start_at_utc = datetime.combine(start_date, time.min, tzinfo=KST).astimezone(utc)
    end_at_utc = datetime.combine(end_date + timedelta(days=1), time.min, tzinfo=KST).astimezone(utc)
    return start_at_utc, end_at_utc, preview_limit

