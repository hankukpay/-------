from __future__ import annotations

from typing import Final

from app.duckdb_helpers.errors import DuckDbServiceError
from app.duckdb_helpers.sql import sql_string_literal


WORK_ITEMS_OBT: Final[str] = 'dbt_dev_mart.obt_palette__work_items_enriched_full'
ENCOUNTERS_OBT: Final[str] = 'dbt_dev_mart.obt_palette__encounters_enriched_full'
PAYMENTS_FCT: Final[str] = 'dbt_dev_mart.fct_palette__payments'
HOSPITALS_DIM: Final[str] = 'dbt_dev_mart.dim_palette__hospitals'


def _normalize_required(value: object, *, label: str) -> str:
    text = str(value or '').strip()
    if not text:
        raise DuckDbServiceError(f'{label}를 입력해 주세요.')
    return text


def build_encounter_statement_header_query(*, hospital_id: str, encounter_id: str) -> str:
    hospital_id = _normalize_required(hospital_id, label='병원')
    encounter_id = _normalize_required(encounter_id, label='encounter_id')

    return (
        f"""
select
    e.hospital_id,
    e.encounter_id,
    h.hospital_name,
    h.hospital_chief_name,
    e.treatment_at,
    e.claim_type,
    e.doctor_member_id,
    e.doctor_name,
    e.visit_purpose_name,
    e.purpose_of_visit_detail,
    e.is_first_visit,
    e.patient_name,
    e.chart_url
from {ENCOUNTERS_OBT} e
left join {HOSPITALS_DIM} h
  on e.hospital_id = h.hospital_id
where e.hospital_id = {sql_string_literal(hospital_id)}
  and cast(e.encounter_id as varchar) = {sql_string_literal(encounter_id)}
  and e.deleted_at is null
""".strip()
    )


def build_encounter_statement_work_items_query(*, hospital_id: str, encounter_id: str) -> str:
    hospital_id = _normalize_required(hospital_id, label='병원')
    encounter_id = _normalize_required(encounter_id, label='encounter_id')

    return (
        f"""
select
    work_item_sk,
    work_item_type,
    work_item_id,
    order_id,
    ticket_purchase_id,
    ticket_refund_amount,
    ticket_use_id,
    ticket_purchase_id_used,
    ticket_use_round,
    ticket_purchase_count,
    code,
    name_ko,
    order_original_total_charge,
    order_total_charge,
    is_coupon_used,
    is_ticket_used
from {WORK_ITEMS_OBT}
where hospital_id = {sql_string_literal(hospital_id)}
  and cast(encounter_id as varchar) = {sql_string_literal(encounter_id)}
  and work_item_type in ('order', 'ticket_purchase', 'ticket_refund')
  and deleted_at is null
  and coalesce(is_in_hospital, true) is true
order by
  case work_item_type
    when 'order' then 1
    when 'ticket_purchase' then 2
    when 'ticket_refund' then 3
    else 99
  end,
  work_item_id
""".strip()
    )


def build_encounter_statement_payment_query(*, hospital_id: str, encounter_id: str) -> str:
    hospital_id = _normalize_required(hospital_id, label='병원')
    encounter_id = _normalize_required(encounter_id, label='encounter_id')

    return (
        f"""
select
    payment_id,
    hospital_id,
    patient_id,
    encounter_id,
    total_charge,
    insurer_charge,
    subsidy_charge,
    patient_charge,
    patient_charge_after_point_deduction,
    patient_payment_amount,
    patient_payment_cash_amount,
    patient_payment_credit_amount,
    patient_discount_amount,
    patient_prepayment_deduction,
    point_charge_payment_amount,
    point_charged_amount,
    point_used_amount,
    patient_balance,
    last_modified_at
from {PAYMENTS_FCT}
where hospital_id = {sql_string_literal(hospital_id)}
  and cast(encounter_id as varchar) = {sql_string_literal(encounter_id)}
  and deleted_at is null
""".strip()
    )
