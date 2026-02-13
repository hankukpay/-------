from __future__ import annotations

import html
from typing import Any
from urllib.parse import quote

from app.encounter_statement_print.domain import (
    format_dt_kst,
    format_krw,
    format_point,
    to_int_amount,
    to_int_amount_or_zero,
)


def escape_html(value: Any) -> str:
    return html.escape(str(value if value is not None else ''))


def build_name_seal_data_uri(name: str) -> str:
    seal_name = str(name or '').strip() or '원장'
    seal_chars = [char for char in seal_name if str(char).strip()]
    if not seal_chars:
        seal_chars = ['원', '장']

    char_count = len(seal_chars)
    if char_count == 1:
        y_positions = [86.0]
    else:
        top_y = 48.0
        bottom_y = 124.0
        step = (bottom_y - top_y) / (char_count - 1)
        y_positions = [top_y + (index * step) for index in range(char_count)]

    font_size = 28 if char_count <= 3 else 24 if char_count <= 4 else 20
    char_nodes = '\n  '.join(
        (
            f'<text x="66" y="{y:.1f}" text-anchor="middle" dominant-baseline="middle" '
            f'fill="#b91c1c" font-size="{font_size}" font-weight="700">{html.escape(char)}</text>'
        )
        for char, y in zip(seal_chars, y_positions)
    )

    svg = f"""
<svg xmlns="http://www.w3.org/2000/svg" width="132" height="172" viewBox="0 0 132 172">
  <ellipse cx="66" cy="86" rx="50" ry="74" fill="none" stroke="#b91c1c" stroke-width="4"/>
  {char_nodes}
</svg>
""".strip()
    return f"data:image/svg+xml;utf8,{quote(svg)}"


def _resolve_work_item_amounts(*, work_item_type: str, original: Any, charged: Any, refund_amount: Any) -> tuple[int, int, int]:
    if work_item_type in {'order', 'ticket_purchase'}:
        original_int = to_int_amount_or_zero(original)
        charged_int = to_int_amount_or_zero(charged)
        coupon_discount = max(0, original_int - charged_int)
        return original_int, coupon_discount, charged_int

    refund_int = to_int_amount_or_zero(refund_amount)
    return 0, 0, -refund_int


def _build_work_item_labels(*, work_item_type: str, is_coupon_used: Any, is_ticket_used: Any, ticket_use_round: Any, ticket_purchase_count: Any) -> list[str]:
    labels: list[str] = []
    if is_coupon_used is True:
        labels.append('쿠폰')

    if is_ticket_used is True:
        use_round_int = to_int_amount(ticket_use_round)
        purchase_count_int = to_int_amount(ticket_purchase_count)
        if use_round_int is not None and purchase_count_int is not None:
            labels.append(f'티켓 {use_round_int}/{purchase_count_int}회')
        else:
            labels.append('티켓 사용')

    if work_item_type == 'ticket_purchase':
        purchase_count_int = to_int_amount(ticket_purchase_count)
        if purchase_count_int is not None:
            labels.append(f'{purchase_count_int}회')

    return labels


def _resolve_work_item_type_label(*, work_item_type: str, is_ticket_used: Any) -> str:
    if work_item_type == 'order':
        return '티켓 사용' if is_ticket_used is True else '오더'
    if work_item_type == 'ticket_purchase':
        return '티켓 구매'
    if work_item_type == 'ticket_refund':
        return '티켓 환불'
    return work_item_type


def _build_work_item_row_html(row: dict[str, Any]) -> str:
    work_item_type = str(row.get('work_item_type') or '')
    name_ko = row.get('name_ko') or ''
    is_coupon_used = row.get('is_coupon_used')
    is_ticket_used = row.get('is_ticket_used')
    ticket_use_round = row.get('ticket_use_round')
    ticket_purchase_count = row.get('ticket_purchase_count')

    original_display, coupon_discount, charged_display = _resolve_work_item_amounts(
        work_item_type=work_item_type,
        original=row.get('order_original_total_charge'),
        charged=row.get('order_total_charge'),
        refund_amount=row.get('ticket_refund_amount'),
    )

    labels = _build_work_item_labels(
        work_item_type=work_item_type,
        is_coupon_used=is_coupon_used,
        is_ticket_used=is_ticket_used,
        ticket_use_round=ticket_use_round,
        ticket_purchase_count=ticket_purchase_count,
    )
    label_text = ' · '.join(labels)
    item_name = escape_html(name_ko)
    if label_text:
        item_name += f'<div class="muted">{escape_html(label_text)}</div>'

    type_label = _resolve_work_item_type_label(work_item_type=work_item_type, is_ticket_used=is_ticket_used)

    return (
        f"""
      <tr>
        <td class="nowrap">{escape_html(type_label)}</td>
        <td>{item_name}</td>
        <td class="right nowrap">{format_krw(original_display)}</td>
        <td class="right nowrap">{format_krw(coupon_discount)}</td>
        <td class="right nowrap">{format_krw(charged_display)}</td>
      </tr>
""".rstrip()
    )


def build_work_items_rows_html(work_items_df) -> str:
    rows = [_build_work_item_row_html(row) for row in work_items_df.to_dict('records')]
    if not rows:
        rows.append(
            """
      <tr>
        <td colspan="5" class="muted">표시할 청구 항목이 없습니다.</td>
      </tr>
""".rstrip()
        )
    return '\n'.join(rows)


def _build_settlement_row_html(*, label: str, value: Any, unit: str = 'krw', bold: bool = False) -> str:
    amount_html = format_point(value) if unit == 'point' else format_krw(value)
    if bold:
        amount_html = f'<strong>{amount_html}</strong>'
    return (
        f"""
      <tr>
        <th>{escape_html(label)}</th>
        <td class="right">{amount_html}</td>
      </tr>
""".rstrip()
    )


def _build_point_charge_row_value_html(*, point_charge_payment_amount: Any, point_charged_amount: Any) -> str:
    payment_amount_text = format_krw(point_charge_payment_amount)
    charged_point_int = to_int_amount_or_zero(point_charged_amount)
    if charged_point_int > 0:
        point_text = f'충전 +{charged_point_int:,}P'
    elif charged_point_int < 0:
        point_text = f'환불 {charged_point_int:,}P'
    else:
        point_text = '포인트 0P'
    return f'{payment_amount_text} ({point_text})'


def _build_settlement_section_html(*, title: str, rows: list[str]) -> str:
    rows_html = '\n'.join(rows)
    return (
        f"""
  <div class="settlement-section">
    <h4 class="settlement-section-title">{escape_html(title)}</h4>
    <table class="settlement-table">
      <tbody>
{rows_html}
      </tbody>
    </table>
  </div>
""".rstrip()
    )


def build_settlement_sections_html(
    *,
    charged_total: Any,
    point_charge_payment_amount: Any,
    point_charged_amount: Any,
    patient_charge_settlement_base: Any,
    patient_payment_credit: Any,
    patient_payment_cash: Any,
    point_used_amount: Any,
    patient_discount_amount: Any,
    patient_prepayment_deduction: Any,
    patient_balance: Any,
) -> str:
    point_charge_payment_int = to_int_amount_or_zero(point_charge_payment_amount)
    point_charged_int = to_int_amount_or_zero(point_charged_amount)
    point_used_int = to_int_amount_or_zero(point_used_amount)
    point_remaining_in_this_payment = max(point_charged_int - point_used_int, 0)

    target_rows = [
        _build_settlement_row_html(label='진료 청구 합계', value=charged_total),
    ]
    if point_charge_payment_int != 0 or point_charged_int != 0:
        if point_charge_payment_int > 0:
            point_charge_payment_label = '포인트 충전 결제금'
        elif point_charge_payment_int < 0:
            point_charge_payment_label = '포인트 환불 결제금'
        else:
            point_charge_payment_label = '포인트 충전/환불 결제금'
        point_charge_row_value_html = _build_point_charge_row_value_html(
            point_charge_payment_amount=point_charge_payment_amount,
            point_charged_amount=point_charged_amount,
        )
        target_rows.append(
            f"""
      <tr>
        <th>{escape_html(point_charge_payment_label)}</th>
        <td class="right">{escape_html(point_charge_row_value_html)}</td>
      </tr>
""".rstrip()
        )
    target_rows.append(_build_settlement_row_html(label='정산 대상 합계', value=patient_charge_settlement_base))

    payment_rows: list[str] = []
    if point_used_int != 0:
        payment_rows.append(
            _build_settlement_row_html(label='진료비에 사용한 포인트', value=point_used_amount, unit='point')
        )

    payment_optional_rows = [
        ('카드 결제', patient_payment_credit),
        ('현금 결제', patient_payment_cash),
        ('수납 할인', patient_discount_amount),
        ('선납금 차감', patient_prepayment_deduction),
    ]
    for label, value in payment_optional_rows:
        if to_int_amount_or_zero(value) != 0:
            payment_rows.append(_build_settlement_row_html(label=label, value=value))
    if not payment_rows:
        payment_rows.append(
            """
      <tr>
        <td colspan="2" class="muted">해당 내역 없음</td>
      </tr>
""".rstrip()
        )

    result_rows = [
        _build_settlement_row_html(
            label='이번 결제 충전 포인트 잔여',
            value=point_remaining_in_this_payment,
            unit='point',
        ),
        _build_settlement_row_html(label='정산 잔액', value=patient_balance, bold=True),
    ]

    return '\n'.join(
        [
            _build_settlement_section_html(title='정산 대상', rows=target_rows),
            _build_settlement_section_html(title='결제/차감 내역', rows=payment_rows),
            _build_settlement_section_html(title='정산 결과', rows=result_rows),
        ]
    )


def build_statement_html(
    *,
    encounter_id: str,
    treatment_at: Any,
    patient_name: Any,
    doctor_name: Any,
    work_items_rows_html: str,
    settlement_sections_html: str,
    hospital_display_name: str,
    hospital_director_name: str,
    hospital_director_seal_data_uri: str,
    printed_at: str,
) -> str:
    patient_label_html = escape_html(patient_name)

    return f"""
<div class="statement-card">
<div class="statement">
  <div class="statement-header">
    <h2>진료내역서</h2>
  </div>
  <div class="statement-meta-grid">
    <div class="statement-meta-item">
      <span class="statement-meta-label">접수 ID</span>
      <span class="statement-meta-value nowrap">{escape_html(encounter_id)}</span>
    </div>
    <div class="statement-meta-item">
      <span class="statement-meta-label">진료일시</span>
      <span class="statement-meta-value nowrap">{format_dt_kst(treatment_at)}</span>
    </div>
    <div class="statement-meta-item">
      <span class="statement-meta-label">환자</span>
      <span class="statement-meta-value">{patient_label_html}</span>
    </div>
    <div class="statement-meta-item">
      <span class="statement-meta-label">담당의</span>
      <span class="statement-meta-value">{escape_html(doctor_name)}</span>
    </div>
  </div>

  <h3 class="statement-section-title">청구 항목</h3>
  <table class="charges">
    <thead>
      <tr>
        <th class="nowrap">구분</th>
        <th>항목</th>
        <th class="right nowrap">원금</th>
        <th class="right nowrap">쿠폰 할인</th>
        <th class="right nowrap">청구금액</th>
      </tr>
    </thead>
    <tbody>
{work_items_rows_html}
    </tbody>
  </table>

  <h3 class="statement-section-title">정산/수납</h3>
{settlement_sections_html}

  <div class="statement-signoff">
    <div class="statement-signoff-left">
      <strong>상호</strong>: {escape_html(hospital_display_name)}
    </div>
    <div class="statement-signoff-representative">
      <strong>대표</strong>: {escape_html(hospital_director_name)}
    </div>
    <div class="statement-signoff-seal">
      <div class="statement-seal-wrap">
        <div class="statement-seal-label muted">(서명 또는 인)</div>
        <img
          class="statement-seal-image"
          src="{hospital_director_seal_data_uri}"
          alt="{escape_html(hospital_director_name)} 도장"
        />
      </div>
    </div>
  </div>

  <div style="margin-top: 6px;" class="muted">
    인쇄일시: {escape_html(printed_at)}
  </div>
  </div>
</div>
""".rstrip()
