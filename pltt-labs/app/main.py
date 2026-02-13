from __future__ import annotations

from pathlib import Path

import streamlit as st

app_dir = Path(__file__).resolve().parent

from app.api_service import hospital_contexts, sync_current_hospital_context
from app.page_registry import build_navigation
from app.access_control import bootstrap_auth_session


st.set_page_config(page_title='병원 대시보드', layout='wide')
bootstrapped = bootstrap_auth_session(stop_on_failure=False)

page = st.navigation(build_navigation(app_dir), expanded=True)

if not bootstrapped:
    st.stop()

user = st.session_state.get('user') or {}
user_email = user.get('email') or '알 수 없음'

@st.dialog('로그아웃 안내')
def _show_logout_dialog() -> None:
    st.markdown(
        '이 대시보드에서는 별도의 로그아웃 기능을 제공하지 않습니다.  \n'
        '닥터팔레트에서 로그아웃하시면 이 대시보드도 함께 로그아웃됩니다.'
    )
    if st.button('확인', type='primary'):
        st.rerun()


def _on_hospital_change() -> None:
    sync_current_hospital_context()


with st.sidebar:
    st.caption(f'사용자: {user_email}')

    if st.button('로그아웃', type='secondary'):
        _show_logout_dialog()

    st.divider()

    contexts = hospital_contexts()
    if contexts:
        by_id = {c.hospital_id: c for c in contexts}
        hospital_ids = sorted(
            by_id.keys(),
            key=lambda hid: (by_id[hid].hospital_name.strip().casefold(), by_id[hid].hospital_id),
        )

        if len(hospital_ids) > 1:
            st.selectbox(
                '병원',
                options=hospital_ids,
                format_func=lambda hid: by_id[hid].hospital_name,
                key='current_hospital',
                on_change=_on_hospital_change,
            )
        else:
            only_hospital_id = hospital_ids[0]
            if st.session_state.get('current_hospital') != only_hospital_id:
                st.session_state['current_hospital'] = only_hospital_id
                _on_hospital_change()
    else:
        st.info('이 사용자에게 접근 가능한 병원이 없습니다.')

page.run()
