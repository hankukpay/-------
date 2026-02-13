import streamlit as st

ADMIN_GROUP_EMAILS = ['minkyoo.cha@medibloc.org', 'eunsol@medibloc.org', 'wkkho@medibloc.org', 'bonnie@medibloc.org']

def is_in_admin_group() -> bool:
    """Checks if the current user is in the admin group based on email from JWT."""
    jwt_payload = st.session_state.get('jwt_payload')
    if jwt_payload and jwt_payload.get('email') in ADMIN_GROUP_EMAILS:
        return True
    return False

def verify_admin_access():
    """If the user is not in the admin group, shows an error and stops the script."""
    if not is_in_admin_group():
        st.error("이 페이지에 접근할 권한이 없습니다.")
        st.stop()
