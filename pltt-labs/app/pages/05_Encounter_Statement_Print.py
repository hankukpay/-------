from __future__ import annotations

from datetime import datetime, timezone
from urllib.parse import urlparse

import streamlit as st

from app.access_control import (
    bootstrap_auth_session,
    get_current_hospital_access_context,
    require_hospital_page_enabled,
    require_hospital_permission,
)
from app.encounter_statement_print.domain import (
    compute_summary,
    format_krw,
    to_int_amount,
    to_int_amount_or_zero,
)
from app.encounter_statement_print.print_mode import render_print_css, trigger_print_dialog
from app.encounter_statement_print.renderer import (
    build_name_seal_data_uri,
    build_settlement_sections_html,
    build_statement_html,
    build_work_items_rows_html,
)
from app.duckdb_helpers.executor import query_df
from app.duckdb_helpers.queries.encounter_statement import (
    build_encounter_statement_header_query,
    build_encounter_statement_payment_query,
    build_encounter_statement_work_items_query,
)
from app.duckdb_helpers.run_metadata import get_last_successful_dbt_run_started_at
from app.duckdb_helpers.connection import duckdb_file_signature
from app.duckdb_helpers.errors import DuckDbServiceError
from app.exporting.constants import KST


bootstrap_auth_session()
require_hospital_permission('paperReadWrite')
require_hospital_page_enabled('encounter_statement_print')

st.title('진료내역서 프린트')


def _get_query_params() -> dict[str, list[str]]:
    raw_params = dict(st.query_params)

    normalized: dict[str, list[str]] = {}
    for key, raw in raw_params.items():
        if raw is None:
            normalized[str(key)] = []
        elif isinstance(raw, list):
            normalized[str(key)] = [str(item) for item in raw]
        else:
            normalized[str(key)] = [str(raw)]
    return normalized


def _set_query_params(**kwargs: str | None) -> None:
    to_set = {k: v for k, v in kwargs.items() if v is not None}
    st.query_params.clear()
    for key, value in to_set.items():
        st.query_params[str(key)] = str(value)


def _is_allowed_chart_url(url: str) -> bool:
    text = str(url or '').strip()
    if not text:
        return False

    try:
        parsed = urlparse(text)
    except Exception:
        return False

    if parsed.scheme not in {'http', 'https'}:
        return False
    if not parsed.netloc:
        return False

    return True


current = get_current_hospital_access_context() or {}
hospital_id = str(current.get('hospitalId') or '').strip()
hospital_name = str(current.get('hospitalName') or '').strip()

if not hospital_id:
    st.error('선택된 병원이 없습니다.')
    st.stop()

query_params = _get_query_params()
print_mode = (query_params.get('print') or [''])[0] == '1'
prefill_encounter_id = (query_params.get('encounter_id') or [''])[0]
encounter_id_key = 'encounter_statement_encounter_id'

if '_encounter_statement_auto_print' not in st.session_state:
    st.session_state['_encounter_statement_auto_print'] = False

try:
    db_path, db_mtime_ns = duckdb_file_signature()
except DuckDbServiceError as exc:
    st.error(str(exc))
    st.stop()

last_success_run_started_at_kst = None
last_success_run_started_at = get_last_successful_dbt_run_started_at(db_path=db_path, db_mtime_ns=db_mtime_ns)
if last_success_run_started_at is not None:
    if last_success_run_started_at.tzinfo is None:
        last_success_run_started_at = last_success_run_started_at.replace(tzinfo=timezone.utc)
    last_success_run_started_at_kst = last_success_run_started_at.astimezone(KST)

render_print_css(print_mode=print_mode)

if not print_mode:
    st.subheader(hospital_name or '선택된 병원')
    if last_success_run_started_at_kst is not None:
        st.caption(
            '데이터 업데이트 시간: '
            f"{last_success_run_started_at_kst.strftime('%Y-%m-%d %H:%M:%S')} (KST)"
        )
    else:
        st.caption('데이터 업데이트 시간: 알 수 없음')

    st.divider()

    with st.form('encounter_statement_form'):
        prefill_value = str(prefill_encounter_id or '').strip()
        if prefill_value and (print_mode or not str(st.session_state.get(encounter_id_key) or '').strip()):
            st.session_state[encounter_id_key] = prefill_value

        st.text_input(
            'encounter_id',
            placeholder='예: 123456789',
            key=encounter_id_key,
        )
        submitted = st.form_submit_button('조회', type='primary')

    if submitted:
        encounter_id_submitted = str(st.session_state.get(encounter_id_key) or '').strip()
        _set_query_params(encounter_id=encounter_id_submitted)

if print_mode:
    prefill_value = str(prefill_encounter_id or '').strip()
    if prefill_value:
        st.session_state[encounter_id_key] = prefill_value

encounter_id = str(st.session_state.get(encounter_id_key) or prefill_encounter_id or '').strip()

if not encounter_id:
    if print_mode:
        st.error('encounter_id가 필요합니다. (query param: encounter_id)')
    st.stop()

header_query = build_encounter_statement_header_query(hospital_id=hospital_id, encounter_id=encounter_id)
payment_query = build_encounter_statement_payment_query(hospital_id=hospital_id, encounter_id=encounter_id)
work_items_query = build_encounter_statement_work_items_query(hospital_id=hospital_id, encounter_id=encounter_id)

try:
    header_df = query_df(
        db_path=db_path,
        db_mtime_ns=db_mtime_ns,
        query=header_query,
        tenant_cache_key=hospital_id,
    )
    payments_df = query_df(
        db_path=db_path,
        db_mtime_ns=db_mtime_ns,
        query=payment_query,
        tenant_cache_key=hospital_id,
    )
    work_items_df = query_df(
        db_path=db_path,
        db_mtime_ns=db_mtime_ns,
        query=work_items_query,
        tenant_cache_key=hospital_id,
    )
except Exception as exc:
    st.error(str(exc))
    st.stop()

if len(header_df.index) == 0:
    st.error('해당 병원에서 encounter_id를 찾을 수 없습니다.')
    if print_mode:
        if st.button('이전으로', type='secondary'):
            _set_query_params(print=None, encounter_id=encounter_id)
            st.rerun()
    st.stop()

header_row = header_df.to_dict('records')[0] if len(header_df.index) else {}
payments_row = payments_df.to_dict('records')[0] if len(payments_df.index) else {}

hospital_name_from_data = str(header_row.get('hospital_name') or '').strip()
hospital_chief_name = str(header_row.get('hospital_chief_name') or '').strip()
patient_name = header_row.get('patient_name') or ''
treatment_at = header_row.get('treatment_at')
doctor_name = header_row.get('doctor_name') or ''

summary = compute_summary(work_items_df)

patient_charge = payments_row.get('patient_charge')
patient_balance = payments_row.get('patient_balance')
patient_payment_cash = payments_row.get('patient_payment_cash_amount')
patient_payment_credit = payments_row.get('patient_payment_credit_amount')
patient_payment_amount = payments_row.get('patient_payment_amount')
patient_discount_amount = payments_row.get('patient_discount_amount')
patient_prepayment_deduction = payments_row.get('patient_prepayment_deduction')
point_charge_payment_amount = payments_row.get('point_charge_payment_amount')
point_charged_amount = payments_row.get('point_charged_amount')
point_used_amount = payments_row.get('point_used_amount')

try:
    expected_payment_amount = to_int_amount_or_zero(patient_payment_cash) + to_int_amount_or_zero(
        patient_payment_credit
    )
    payment_amount_int = to_int_amount_or_zero(patient_payment_amount)
except Exception:
    expected_payment_amount = None
    payment_amount_int = None

patient_charge_int = to_int_amount(patient_charge)
point_used_int = to_int_amount_or_zero(point_used_amount)
patient_charge_settlement_base = patient_charge_int

try:
    if patient_charge_settlement_base is None:
        expected_balance = None
    else:
        expected_balance = (
            int(patient_charge_settlement_base)
            - to_int_amount_or_zero(patient_payment_amount)
            - to_int_amount_or_zero(patient_discount_amount)
            - to_int_amount_or_zero(patient_prepayment_deduction)
            - point_used_int
        )
    patient_balance_int = to_int_amount_or_zero(patient_balance)
except Exception:
    expected_balance = None
    patient_balance_int = None

if not print_mode:
    cols = st.columns([1, 2])
    with cols[0]:
        if st.button('프린트', type='primary'):
            st.session_state['_encounter_statement_auto_print'] = True
            _set_query_params(print='1', encounter_id=encounter_id)
            st.rerun()
    with cols[1]:
        chart_url = header_row.get('chart_url')
        if chart_url:
            chart_url_text = str(chart_url).strip()
            if _is_allowed_chart_url(chart_url_text):
                st.link_button('차트 열기', chart_url_text)
            else:
                st.warning('차트 URL이 허용되지 않았습니다.')

if print_mode and st.session_state.get('_encounter_statement_auto_print') is True:
    st.session_state['_encounter_statement_auto_print'] = False
    trigger_print_dialog()

if print_mode:
    if st.button('이전으로', type='secondary'):
        _set_query_params(print=None, encounter_id=encounter_id)
        st.rerun()

work_items_rows_html = build_work_items_rows_html(work_items_df)
settlement_sections_html = build_settlement_sections_html(
    charged_total=summary.charged_total,
    point_charge_payment_amount=point_charge_payment_amount,
    point_charged_amount=point_charged_amount,
    patient_charge_settlement_base=patient_charge_settlement_base,
    patient_payment_credit=patient_payment_credit,
    patient_payment_cash=patient_payment_cash,
    point_used_amount=point_used_amount,
    patient_discount_amount=patient_discount_amount,
    patient_prepayment_deduction=patient_prepayment_deduction,
    patient_balance=patient_balance,
)
hospital_display_name = hospital_name_from_data or str(hospital_name or '').strip() or '-'
hospital_director_name = hospital_chief_name or '대표원장'
hospital_director_seal_data_uri = build_name_seal_data_uri(hospital_director_name)
printed_at = datetime.now(tz=KST).strftime('%Y-%m-%d %H:%M:%S (KST)')

statement_html = build_statement_html(
    encounter_id=encounter_id,
    treatment_at=treatment_at,
    patient_name=patient_name,
    doctor_name=doctor_name,
    work_items_rows_html=work_items_rows_html,
    settlement_sections_html=settlement_sections_html,
    hospital_display_name=hospital_display_name,
    hospital_director_name=hospital_director_name,
    hospital_director_seal_data_uri=hospital_director_seal_data_uri,
    printed_at=printed_at,
)
if expected_payment_amount is not None and payment_amount_int is not None:
    if expected_payment_amount != payment_amount_int:
        st.warning(
            '결제수단 합계 불일치: '
            f"cash+credit={format_krw(expected_payment_amount)} / "
            f"patient_payment_amount={format_krw(payment_amount_int)}"
        )

if expected_balance is not None and patient_balance_int is not None:
    if expected_balance != patient_balance_int:
        st.warning(
            '잔액 정합성 경고: '
            f"예상 잔액={format_krw(expected_balance)} / "
            f"patient_balance={format_krw(patient_balance_int)}"
        )

st.html(statement_html)
