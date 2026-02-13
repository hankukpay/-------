from __future__ import annotations

import pandas as pd
import streamlit as st

from app.api_service import hospital_contexts
from app.access_control import (
    bootstrap_auth_session,
    require_dashboard_super_admin,
)


bootstrap_auth_session()
require_dashboard_super_admin()

st.title('병원별 권한')
st.caption('이 계정이 접근 가능한 병원과 권한을 확인합니다.')

contexts = hospital_contexts()
if contexts:
    def _role_label(role: str | None) -> str:
        if not role:
            return ''
        role = str(role).strip().upper()
        if role == 'OWNER':
            return '소유자'
        if role == 'MEMBER':
            return '멤버'
        return role

    df = pd.DataFrame(
        [
            {
                '병원명': ctx.hospital_name,
                '역할': _role_label(ctx.role),
                '인사이트 조회': '가능' if 'insightRead' in ctx.permissions else '불가',
                '문서 발급': '가능' if 'paperReadWrite' in ctx.permissions else '불가',
            }
            for ctx in contexts
        ]
    )
    st.dataframe(df, width='stretch')
else:
    st.info('이 사용자에게 접근 가능한 병원이 없습니다.')
