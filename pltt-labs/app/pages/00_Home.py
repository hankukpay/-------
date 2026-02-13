from __future__ import annotations

import streamlit as st

from app.access_control import bootstrap_auth_session, get_current_hospital_access_context


bootstrap_auth_session()

current = get_current_hospital_access_context() or {}
hospital_name = str(current.get('hospitalName') or '').strip()

st.title(f'{hospital_name} 대시보드' if hospital_name else '병원 대시보드')

user = st.session_state.get('user') or {}
user_name = str(user.get('name') or '').strip()
if user_name:
    st.subheader(f'{user_name} 선생님 안녕하세요.')
else:
    st.subheader('안녕하세요.')

if not current:
    st.info('접근 가능한 병원이 없습니다. 권한을 확인해주세요.')

st.write('왼쪽 메뉴에서 원하는 페이지를 선택해 시작하세요.')
