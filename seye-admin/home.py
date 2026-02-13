import streamlit as st

def home():
    st.title("Home")

    # Default welcome message
    welcome_message = "안녕하세요! SEYE 관리 페이지에 오신 것을 환영합니다."

    jwt_payload = st.session_state.get('jwt_payload')
    if jwt_payload:
        # Try to get name or email from payload
        given_name = jwt_payload.get("given_name")
        family_name = jwt_payload.get("family_name")
        email = jwt_payload.get("email")

        if family_name and given_name:
            # Use full name if available
            welcome_message = f"안녕하세요, {family_name}{given_name}님! SEYE 관리 페이지에 오신 것을 환영합니다."
        elif email:
            # Use email if name is not available
            welcome_message = f"안녕하세요, {email}님! SEYE 관리 페이지에 오신 것을 환영합니다."

    st.write(welcome_message)

if __name__ == "__main__":
    home()
