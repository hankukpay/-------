import streamlit as st

from utils.auth_utils import decode_jwt_payload
from utils.permissions import is_in_admin_group

st.set_page_config(
    layout="wide",
)

# Initialize JWT payload in the session state
if 'jwt_payload' not in st.session_state:
    headers = st.context.headers
    oidc_data_header = "X-Amzn-Oidc-Data"
    raw_jwt = headers.get(oidc_data_header)
    st.session_state['raw_jwt'] = raw_jwt
    st.session_state['jwt_payload'] = decode_jwt_payload(raw_jwt) if raw_jwt else None

# --- Page Definitions ---
home_page = st.Page(
    "home.py",
    title="Home",
    icon=":material/home:",
    default=True
)

# Homepage Management Pages
product_update_page = st.Page(
    "homepage/product_update.py",
    title="상품 관리",
    icon=":material/edit:",
    default=False,
    url_path='homepage__product_update',
)

popup_manager_page = st.Page(
    "homepage/popup_manager.py",
    title="팝업 관리",
    icon=":material/image:",
    default=False,
    url_path='homepage__popup_manager',
)

medical_staff_page = st.Page(
    "homepage/medical_staff.py",
    title="의료진 소개 관리",
    icon=":material/people:",
    default=False,
    url_path='homepage__medical_staff',
)

# Statistics Pages
source_tracking_page = st.Page(
    "stats/source_tracking.py",
    title="유입경로",
    icon=":material/analytics:",
    default=False,
    url_path='stats__source_tracking',
)

naver_reviews_page = st.Page(
    "stats/naver_reviews.py",
    title="네이버 리뷰",
    icon=":material/reviews:",
    default=False,
    url_path='stats__naver_reviews',
)

reservations_stats_page = st.Page(
    "stats/google_reservations_stats.py",
    title="구글 예약 통계",
    icon=":material/event_available:",
    default=False,
    url_path='stats__google_reservations',
)

# 팔레트 HQ
hq_encounter_stats_page = st.Page(
    "hq/palette_revenue_stats.py",
    title="매출 통계",
    icon=":material/local_hospital:",
    default=False,
    url_path='hq__palette_encounter_stats',
)

# CRM Marketing Pages
hospital_management_page = st.Page(
    "crmmarketing/hospital_management.py",
    title="병원 관리",
    icon=":material/local_hospital:",
    default=False,
    url_path='crmmarketing__hospital_management',
)

facebook_pages_page = st.Page(
    "crmmarketing/facebook_pages.py",
    title="Facebook 페이지",
    icon=":material/thumb_up:",
    default=False,
    url_path='crmmarketing__facebook_pages',
)

# 팔레트
ad_landing_page = st.Page(
    "palette/ad_landing_page.py",
    title="광고 랜딩 페이지",
    icon=":material/campaign:",
    default=False,
    url_path='palette__ad_landing_page',
)

current_hospital_active_members_page = st.Page(
    "palette/current_hospital_active_members.py",
    title="활성 병원 유저",
    icon=":material/people:",
    default=False,
    url_path='palette__current_hospital_active_members',
)

google_merchants_page = st.Page(
    "palette/google_merchants.py",
    title="Google Merchant 관리",
    icon=":material/store:",
    default=False,
    url_path='palette__google_merchants',
)

google_service_feed_page = st.Page(
    "palette/google_service_feed.py",
    title="Google Service 관리",
    icon=":material/medical_services:",
    default=False,
    url_path='palette__google_service_feed',
)

merchant_data_import_page = st.Page(
    "palette/merchant_data_import.py",
    title="Merchant 데이터 가져오기",
    icon=":material/cloud_download:",
    default=False,
    url_path='palette__merchant_data_import',
)

# 메디패스
samsung_seoul_hospital_stats_page = st.Page(
    "medipass/samsung_seoul_stats.py",
    title="삼성서울병원 통계",
    icon=":material/local_hospital:",
    default=False,
    url_path="medipass__samsung_seoul_stats",
)

# --- Navigation Setup ---
pages = {
    "기본": [home_page],
    "홈페이지 관리": [product_update_page, popup_manager_page, medical_staff_page],
    "통계": [source_tracking_page, naver_reviews_page, reservations_stats_page],
    "우상향마케팅": [hospital_management_page, facebook_pages_page],
    "팔레트": [ad_landing_page, current_hospital_active_members_page, google_merchants_page, google_service_feed_page],
    "메디패스": [samsung_seoul_hospital_stats_page],
}

if is_in_admin_group():
    # Test Pages
    jwt_info_page = st.Page(
        "test/jwt_info.py",
        title="JWT 정보 확인",
        icon=":material/bug_report:",
        default=False,
        url_path='test__jwt_info',
    )

    pages.update({
        "팔레트 HQ": [hq_encounter_stats_page],
        "기타 테스트": [jwt_info_page],
    })

pg = st.navigation(
    pages
)

# --- Run the App ---
pg.run()
