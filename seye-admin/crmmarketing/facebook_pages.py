import os

import requests
import streamlit as st

FACEBOOK_API_VERSION = 'v22.0'


def get_facebook_pages(access_token):
    """Retrieve Facebook pages from Graph API me/accounts endpoint"""
    try:
        all_pages = []
        url = f"https://graph.facebook.com/{FACEBOOK_API_VERSION}/me/accounts"
        params = {
            "access_token": access_token,
            "fields": "id,name,category,access_token,tasks",
        }

        while url:
            response = requests.get(url, params=params)
            response.raise_for_status()

            data = response.json()
            print(data)
            all_pages.extend(data.get("data", []))

            paging = data.get("paging", {})
            cursors = paging.get("cursors", {})
            after_cursor = cursors.get("after")

            if after_cursor:
                params = {
                    "access_token": access_token,
                    "fields": "id,name,category,access_token,tasks",
                    "after": after_cursor,
                }
            else:
                url = None

        return all_pages, None

    except requests.exceptions.RequestException as e:
        return [], f"API 요청 오류: {str(e)}"
    except Exception as e:
        return [], f"오류: {str(e)}"


def subscribe_to_webhooks(page_id, page_access_token):
    """Subscribe to Facebook page webhooks"""
    try:
        url = f"https://graph.facebook.com/{FACEBOOK_API_VERSION}/{page_id}/subscribed_apps"
        params = {
            "access_token": page_access_token,
            "subscribed_fields": "leadgen",
        }

        response = requests.post(url, params=params)
        response.raise_for_status()

        data = response.json()
        return data.get("success", False), None

    except requests.exceptions.RequestException as e:
        return False, f"API 요청 오류: {str(e)}"
    except Exception as e:
        return False, f"오류: {str(e)}"


def get_subscription_status(page_id, page_access_token):
    """Check if page is subscribed to webhooks"""
    try:
        url = f"https://graph.facebook.com/{FACEBOOK_API_VERSION}/{page_id}/subscribed_apps"
        params = {
            "access_token": page_access_token,
        }

        response = requests.get(url, params=params)
        response.raise_for_status()

        data = response.json()
        apps = data.get("data", [])
        print(data)
        return len(apps) > 0, None

    except requests.exceptions.RequestException as e:
        return False, f"API 요청 오류: {str(e)}"
    except Exception as e:
        return False, f"오류: {str(e)}"


def facebook_pages():
    st.title("📘 Facebook 페이지 관리")
    st.markdown("Facebook 페이지의 웹훅을 관리하고 구독 상태를 확인할 수 있습니다.")

    access_token = os.environ.get("FACEBOOK_ADS_ACCESS_TOKEN")

    if st.button("페이지 목록 조회"):
        with st.spinner("Facebook 페이지 정보를 가져오는 중..."):
            pages_data, error = get_facebook_pages(access_token)

            if error:
                st.error(error)
                return

            if not pages_data:
                st.info("관리 중인 Facebook 페이지가 없습니다.")
                return

            st.session_state.pages_data = pages_data

    if 'pages_data' in st.session_state:
        pages_data = st.session_state.pages_data
        st.subheader(f"관리 중인 Facebook 페이지 ({len(pages_data)}개)")

        if st.button("웹훅 구독"):
            for page in pages_data:
                with st.container():
                    st.markdown(f"### {page.get('name', 'Unknown')}")
                    st.caption(f"ID: {page.get('id', 'N/A')}")

                    with st.spinner("웹훅 구독 중..."):
                        success, error = subscribe_to_webhooks(
                            page.get('id'),
                            page.get('access_token')
                        )
                        if success:
                            st.success(f"{page.get('name')} 페이지 웹훅 구독 완료")
                        if error:
                            st.error(f"웹훅 구독 실패: {error}")

                st.divider()

        else:
            for page in pages_data:
                with st.container():
                    st.markdown(f"### {page.get('name', 'Unknown')}")
                    st.caption(f"ID: {page.get('id', 'N/A')}")
                st.divider()



if __name__ == "__main__":
    facebook_pages()
