from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path

import streamlit as st

from app.access_control import is_dashboard_super_admin


@dataclass(frozen=True, slots=True)
class PageSpec:
    key: str
    path: Path
    title: str
    section: str
    url_path: str
    icon: str | None = None
    hospital_controlled: bool = True
    default: bool = False
    enabled_if: Callable[[], bool] | None = None


def page_specs(app_dir: Path) -> list[PageSpec]:
    pages_dir = app_dir / 'pages'
    return [
        PageSpec(
            key='home',
            path=pages_dir / '00_Home.py',
            title='홈',
            icon='🏠',
            url_path='home',
            section='대시보드',
            hospital_controlled=False,
            default=True,
        ),
        PageSpec(
            key='hospital_permissions',
            path=pages_dir / '91_Hospital_Permissions.py',
            title='병원별 권한',
            icon='🔐',
            url_path='hospital-permissions',
            section='관리',
            hospital_controlled=False,
            enabled_if=is_dashboard_super_admin,
        ),
        PageSpec(
            key='work_items_customer_export',
            path=pages_dir / '02_Work_Items_Customer_Export.py',
            title='할일/오더 통계 내보내기',
            icon='📥',
            url_path='work-items-export',
            section='대시보드',
        ),
        PageSpec(
            key='encounters_enriched_base_export',
            path=pages_dir / '03_Encounters_Enriched_Base_Export.py',
            title='포인트/티켓 내역 내보내기',
            icon='📥',
            url_path='encounters-export',
            section='대시보드',
        ),
        PageSpec(
            key='prepayments_customer_export',
            path=pages_dir / '04_Prepayments_Customer_Export.py',
            title='선납금 내역 내보내기',
            icon='📥',
            url_path='prepayments-export',
            section='대시보드',
        ),
        PageSpec(
            key='encounter_statement_print',
            path=pages_dir / '05_Encounter_Statement_Print.py',
            title='진료내역서 프린트',
            icon='🧾',
            url_path='encounter-statement-print',
            section='대시보드',
        ),
        PageSpec(
            key='page_access_admin',
            path=pages_dir / '90_Page_Access.py',
            title='페이지 노출 설정',
            icon='🛠️',
            url_path='page-access',
            section='관리',
            hospital_controlled=False,
            enabled_if=is_dashboard_super_admin,
        ),
    ]


def build_navigation(app_dir: Path) -> dict[str, list[object]]:
    sections: dict[str, list[object]] = {}
    for spec in page_specs(app_dir):
        if spec.enabled_if and spec.enabled_if() is False:
            continue

        page = st.Page(
            spec.path,
            title=spec.title,
            icon=spec.icon,
            url_path=spec.url_path,
            default=spec.default,
        )
        sections.setdefault(spec.section, []).append(page)

    return sections
