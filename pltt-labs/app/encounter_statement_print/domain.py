from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
import math
from typing import Any

from app.exporting.constants import KST


@dataclass(frozen=True, slots=True)
class StatementSummary:
    original_total: int
    coupon_discount_total: int
    charged_total: int


def to_int_amount(value: Any) -> int | None:
    if value is None:
        return None
    try:
        number = float(value)
    except Exception:
        return None
    if math.isnan(number) or math.isinf(number):
        return None
    return int(round(number))


def to_int_amount_or_zero(value: Any) -> int:
    parsed = to_int_amount(value)
    return int(parsed) if parsed is not None else 0


def format_krw(value: Any) -> str:
    amount = to_int_amount(value)
    if amount is None:
        return '-'
    return f'{amount:,}원'


def format_point(value: Any) -> str:
    amount = to_int_amount(value)
    if amount is None:
        return '-'
    return f'{amount:,}P'


def format_dt_kst(value: Any) -> str:
    if value is None:
        return '-'

    dt: datetime | None = None
    if isinstance(value, datetime):
        dt = value
    else:
        try:
            dt = datetime.fromisoformat(str(value))
        except Exception:
            dt = None

    if dt is None:
        return str(value)

    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(KST).strftime('%Y-%m-%d %H:%M:%S')


def compute_summary(work_items_df) -> StatementSummary:
    original_total = 0
    coupon_discount_total = 0
    charged_total = 0

    for row in work_items_df.to_dict('records'):
        work_item_type = str(row.get('work_item_type') or '').strip()

        original = row.get('order_original_total_charge')
        charged = row.get('order_total_charge')
        refund_amount = row.get('ticket_refund_amount')

        if work_item_type in {'order', 'ticket_purchase'}:
            original_int = to_int_amount_or_zero(original)
            charged_int = to_int_amount_or_zero(charged)
            original_total += original_int
            charged_total += charged_int
            coupon_discount_total += max(0, original_int - charged_int)
        elif work_item_type == 'ticket_refund':
            refund_int = to_int_amount_or_zero(refund_amount)
            charged_total -= refund_int

    return StatementSummary(
        original_total=original_total,
        coupon_discount_total=coupon_discount_total,
        charged_total=charged_total,
    )
