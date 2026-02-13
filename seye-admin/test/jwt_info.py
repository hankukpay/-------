import streamlit as st

from utils.permissions import verify_admin_access


def show_jwt_info():
    """Displays the decoded JWT payload from ALB headers."""
    verify_admin_access()

    st.title("JWT 정보 확인 (테스트용)")
    st.write("AWS ALB를 통해 전달된 JWT(X-Amzn-Oidc-Data)의 페이로드 정보를 표시합니다.")

    jwt_payload = st.session_state.get('jwt_payload')
    if jwt_payload:
        st.subheader("Decoded JWT Payload:")
        st.json(jwt_payload)
    else:
        st.warning("JWT payload is not available in session.")
        raw_jwt = st.session_state.get('raw_jwt')
        st.text_area("Raw JWT Header", raw_jwt or "", height=150)

show_jwt_info()
