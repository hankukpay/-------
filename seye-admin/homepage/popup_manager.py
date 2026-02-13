import json
from datetime import datetime, timedelta

import pytz
import streamlit as st

from utils.db_utils import init_postgresql_engine, run_query
from utils.s3_utils import upload_file_to_s3, generate_unique_key

# 서울 시간대
SEOUL_TZ = pytz.timezone("Asia/Seoul")


def create_popup_redirect_table(engine):
    """팝업 리디렉션 정보를 저장할 테이블을 생성합니다."""
    try:
        create_table_query = """
        CREATE TABLE IF NOT EXISTS public.popup_redirects (
            id INTEGER PRIMARY KEY,
            unique_key TEXT NOT NULL,
            redirect_url TEXT NOT NULL,
            end_date DATE NOT NULL,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            image_urls JSONB,
            CHECK (id IN (1, 2))
        );
        """
        result, error = run_query(engine, create_table_query)
        if error:
            return False, error
        return True, None
    except Exception as e:
        return False, f"테이블 생성 오류: {str(e)}"


def get_popup_data(engine, popup_id):
    """특정 ID의 팝업 데이터를 가져옵니다."""
    try:
        query = "SELECT redirect_url, end_date, image_urls FROM public.popup_redirects WHERE id = :popup_id"
        result, error = run_query(engine, query, {"popup_id": popup_id})

        if error:
            return None, error

        if result.empty:
            return None, None

        return result.iloc[0].to_dict(), None
    except Exception as e:
        return None, f"팝업 데이터 조회 오류: {str(e)}"


def format_redirect_url(redirect_url):
    """팝업 리디렉션 URL을 올바른 형식으로 변환합니다."""
    if redirect_url.startswith("http") or redirect_url.startswith("https"):
        return redirect_url
    elif redirect_url.startswith("/"):
        return f"https://seyeclinic.com{redirect_url}"
    else:
        return f"https://seyeclinic.com/{redirect_url}"


def delete_popup(engine, popup_id):
    """지정된 ID의 팝업을 데이터베이스에서 삭제합니다."""
    try:
        delete_query = f"DELETE FROM public.popup_redirects WHERE id = :popup_id"
        result, error = run_query(engine, delete_query, {"popup_id": popup_id})

        if error:
            return False, error

        return True, None
    except Exception as e:
        return False, f"팝업 삭제 오류: {str(e)}"


def save_redirect_info(engine, popup_id, unique_key, redirect_url, end_date, image_urls):
    """리디렉션 정보를 데이터베이스에 저장합니다."""
    try:
        # 이미 존재하는 ID인지 확인
        check_query = "SELECT COUNT(*) FROM public.popup_redirects WHERE id = :popup_id"
        result, error = run_query(engine, check_query, {"popup_id": popup_id})

        if error:
            return False, error

        exists = result.iloc[0, 0] > 0

        # 이미지 URL을 JSON 형식으로 변환
        import json
        image_urls_json = json.dumps(image_urls)

        if exists:
            # 기존 데이터 업데이트
            update_query = """
            UPDATE public.popup_redirects 
            SET unique_key = :unique_key,
                redirect_url = :redirect_url, 
                end_date = :end_date, 
                image_urls = :image_urls
            WHERE id = :popup_id
            """
            params = {
                "unique_key": unique_key,
                "redirect_url": redirect_url,
                "end_date": end_date.isoformat(),
                "image_urls": image_urls_json,
                "popup_id": popup_id
            }
            result, error = run_query(engine, update_query, params)
        else:
            # 새 데이터 삽입
            insert_query = """
            INSERT INTO public.popup_redirects (id, unique_key, redirect_url, end_date, image_urls)
            VALUES (:popup_id, :unique_key, :redirect_url, :end_date, :image_urls)
            """
            params = {
                "popup_id": popup_id,
                "unique_key": unique_key,
                "redirect_url": redirect_url,
                "end_date": end_date.isoformat(),
                "image_urls": image_urls_json
            }
            result, error = run_query(engine, insert_query, params)

        if error:
            return False, error

        return True, None
    except Exception as e:
        return False, f"데이터 저장 오류: {str(e)}"


def popup_manager():
    """홈페이지 팝업 관리 및 리디렉션 설정 페이지"""
    st.title("홈페이지 팝업 관리")

    # 데이터베이스 연결
    engine, db_error = init_postgresql_engine()
    if db_error:
        st.error(f"데이터베이스 연결 오류: {db_error}")
        return

    # 테이블 생성 확인
    table_created, table_error = create_popup_redirect_table(engine)
    if table_error:
        st.error(f"테이블 생성 오류: {table_error}")
        return

    # 현재 팝업 상태 조회
    st.subheader("현재 팝업 상태")

    popup_col = st.columns(2, border=True)
    for i in range(2):
        popup_id = i + 1
        with popup_col[i]:
            popup_data, popup_error = get_popup_data(engine, popup_id)
            st.markdown(f"### 팝업 {popup_id}")
            if popup_error:
                st.error(f"팝업 {popup_id} 데이터 조회 오류: {popup_error}")
            elif popup_data:
                if popup_data['end_date'] < datetime.now(SEOUL_TZ).date():
                    st.warning("종료됨")
                else:
                    st.success(f"설정됨")

                formatted_url = format_redirect_url(popup_data['redirect_url'])
                st.info(f"팝업 링크: {formatted_url}")

                st.info(f"종료일: {popup_data['end_date'].strftime('%Y-%m-%d')}")

                if 'image_urls' in popup_data and popup_data['image_urls']:
                    try:
                        image_urls = popup_data['image_urls'] if isinstance(popup_data['image_urls'],
                                                                            dict) else json.loads(
                            popup_data['image_urls'])
                        image_cols = st.columns(4, gap="small")
                        if 'ko' in image_urls:
                            with image_cols[0]:
                                st.image(image_urls['ko'], caption="한국어", use_container_width=True)
                        if 'en' in image_urls:
                            with image_cols[1]:
                                st.image(image_urls['en'], caption="영어", use_container_width=True)
                        if 'ja' in image_urls:
                            with image_cols[2]:
                                st.image(image_urls['ja'], caption="일본어", use_container_width=True)
                        if 'zh' in image_urls:
                            with image_cols[3]:
                                st.image(image_urls['zh'], caption="중국어", use_container_width=True)
                    except:
                        st.write("이미지 정보를 불러올 수 없습니다.")

                if st.button("삭제", key=f"delete_popup_{popup_id}", type="primary"):
                    success, error = delete_popup(engine, popup_id)
                    if success:
                        st.success(f"팝업 {popup_id}이(가) 삭제되었습니다.")
                        st.rerun()
                    else:
                        st.error(f"팝업 삭제 오류: {error}")
            else:
                st.info("설정되지 않음")

    st.markdown("---")

    # 팝업 선택
    st.subheader("팝업 설정")
    popup_id = st.radio(
        "설정할 팝업 선택",
        options=[1, 2],
        format_func=lambda x: f"팝업 {x}",
        horizontal=True,
        help="최대 2개의 팝업을 설정할 수 있습니다. 각 팝업은 언어별로 다른 이미지를 가질 수 있습니다."
    )

    # 선택한 팝업의 기존 데이터 가져오기
    selected_popup_data, _ = get_popup_data(engine, popup_id)

    with st.form("popup_upload_form"):
        st.markdown(f"### 팝업 {popup_id} 설정")
        st.subheader("언어별 팝업 이미지 업로드")

        # 이미지 파일 업로더
        col1, col2, col3, col4 = st.columns(4)

        with col1:
            ko_image = st.file_uploader("한국어 이미지 (ko)", type=["png"], key="ko_image")
        with col2:
            en_image = st.file_uploader("영어 이미지 (en)", type=["png"], key="en_image")
        with col3:
            ja_image = st.file_uploader("일본어 이미지 (ja)", type=["png"], key="ja_image")
        with col4:
            zh_image = st.file_uploader("중국어 이미지 (zh)", type=["png"], key="zh_image")

        st.subheader("링크 설정")

        # 기존 데이터가 있으면 기본값으로 설정
        default_redirect = ""
        default_end_date = datetime.now(SEOUL_TZ) + timedelta(days=30)

        if selected_popup_data:
            default_redirect = format_redirect_url(selected_popup_data["redirect_url"])
            if hasattr(selected_popup_data["end_date"], 'isoformat'):  # datetime.date 객체 확인
                default_end_date = selected_popup_data["end_date"]

        # 링크 URL
        redirect_url = st.text_input(
            "링크 URL",
            value=default_redirect,
            help="사용자가 이미지를 클릭할 때 이동할 URL"
        )

        # 종료 날짜
        end_date = st.date_input(
            "종료 날짜",
            value=default_end_date,
            help="이 날짜 이후에는 팝업이 종료됩니다."
        )

        # 제출 버튼
        submit_button = st.form_submit_button(f"팝업 {popup_id} 설정 저장")

    # 양식이 제출되면 처리
    if submit_button:
        # 모든 이미지가 있는지 확인
        if not all([ko_image, en_image, ja_image, zh_image]):
            st.error("모든 언어(한국어, 영어, 일본어, 중국어)의 이미지를 업로드해야 합니다.")
            return

        # 링크 URL 확인
        if not redirect_url:
            st.error("링크 URL을 입력해야 합니다.")
            return

        # 언어 코드 제거하여 URL 정규화
        import re
        # URL에서 언어 코드 패턴 (/ko/, /en/, /ja/, /zh/) 찾기
        lang_pattern = r'(https?://[^/]+)/(?:ko|en|ja|zh)(/.*)'
        match = re.match(lang_pattern, redirect_url)
        if match:
            # 언어 코드 없는 URL로 재구성
            redirect_url = match.group(1) + match.group(2)

        # 각 이미지 업로드 및 URL 저장
        with st.spinner("이미지 업로드 중..."):
            image_urls = {}
            images = {
                "ko": ko_image,
                "en": en_image,
                "ja": ja_image,
                "zh": zh_image
            }

            uuid_key = generate_unique_key()
            for lang_code, image_file in images.items():
                # 파일명 생성
                filename = f"popup/{datetime.now(SEOUL_TZ).date()}/{uuid_key}/{lang_code}.png"

                # 이미지 처리 및 저장
                success, file_url, error = upload_file_to_s3(image_file, filename)

                if not success:
                    st.error(f"{lang_code} 이미지 업로드 오류: {error}")
                    return

                image_urls[lang_code] = f"https://assets.seyeclinic.com/{filename}"

        # 데이터베이스에 정보 저장
        with st.spinner("데이터베이스에 정보 저장 중..."):
            success, error = save_redirect_info(
                engine, popup_id, uuid_key, redirect_url, end_date, image_urls
            )

            if not success:
                st.error(f"데이터베이스 저장 오류: {error}")
                return

        # 성공 메시지 및 정보 표시
        st.success(f"팝업 {popup_id} 설정이 완료되었습니다!")

        st.rerun()  # 페이지 새로고침하여 상태 업데이트


if __name__ == "__main__":
    popup_manager()
