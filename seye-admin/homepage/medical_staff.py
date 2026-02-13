import uuid

import streamlit as st
from streamlit_sortables import sort_items

from utils.db_utils import init_postgresql_engine, run_query
from utils.s3_utils import upload_file_to_s3


def get_file_extension(mime_type):
    mime_to_ext = {
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png'
    }
    return mime_to_ext.get(mime_type, 'jpg')


def generate_filename(mime_type):
    ext = get_file_extension(mime_type)
    return f"{uuid.uuid4()}.{ext}"


def get_medical_staff_data(engine):
    try:
        query = "SELECT * FROM public.doctor_profile ORDER BY director DESC NULLS LAST, \"order\" ASC NULLS LAST"
        result, error = run_query(engine, query)

        if error:
            return None, error

        return result, None
    except Exception as e:
        return None, f"의료진 데이터 조회 오류: {str(e)}"


def update_medical_staff_data(engine, data):
    try:
        query = """
        UPDATE public.doctor_profile 
        SET name_ko = :name_ko, position_ko = :position_ko, career_ko = :career_ko,
            name_en = :name_en, position_en = :position_en, career_en = :career_en,
            name_zh = :name_zh, position_zh = :position_zh, career_zh = :career_zh,
            name_ja = :name_ja, position_ja = :position_ja, career_ja = :career_ja,
            director = :director
        WHERE id = :id
        """
        result, error = run_query(engine, query, data)
        return error
    except Exception as e:
        return f"의료진 데이터 업데이트 오류: {str(e)}"


def delete_medical_staff(engine, staff_id):
    try:
        query = """
        DELETE FROM public.doctor_profile 
        WHERE id = :id
        """
        result, error = run_query(engine, query, {'id': staff_id})
        return error
    except Exception as e:
        return f"의료진 삭제 오류: {str(e)}"


def update_medical_staff_image(engine, staff_id, image_type, image_url):
    try:
        query = f"""
        UPDATE public.doctor_profile 
        SET {image_type} = :image_url
        WHERE id = :id
        """
        result, error = run_query(engine, query, {'id': staff_id, 'image_url': image_url})
        return error
    except Exception as e:
        return f"이미지 URL 업데이트 오류: {str(e)}"


def update_medical_staff_order(engine, order_updates):
    try:
        query = """
        UPDATE public.doctor_profile 
        SET "order" = new_order
        FROM (VALUES %s) AS t(id, new_order)
        WHERE doctor_profile.id = t.id::integer
        """
        values = ','.join(f"({item['id']}, {index})" for index, item in enumerate(order_updates))
        formatted_query = query % values

        result, error = run_query(engine, formatted_query)
        return error
    except Exception as e:
        return f"순서 업데이트 오류: {str(e)}"


def print_medical_staff_info(engine, row):
    with st.container(border=True):
        col1, col2, col3 = st.columns([1, 1, 5])
        with col1:
            st.image(row['image_web'], caption="데스크탑", use_container_width=True)
            web_upload_key = f"web_{row['id']}"
            uploaded_web = st.file_uploader("데스크탑 이미지 업로드", type=['png', 'jpg', 'jpeg'], key=web_upload_key)
            if uploaded_web is not None:
                new_filename = generate_filename(uploaded_web.type)
                s3_path = f"about_seye/doctors/{new_filename}"

                success, _, error = upload_file_to_s3(
                    uploaded_web,
                    s3_path,
                    uploaded_web.type
                )

                if success:
                    file_url = f"https://assets.seyeclinic.com/{s3_path}"
                    error = update_medical_staff_image(engine, row['id'], 'image_web', file_url)
                    if error:
                        st.error(f"데스크탑 이미지 URL 업데이트 실패: {error}")
                    else:
                        if web_upload_key in st.session_state:
                            del st.session_state[web_upload_key]
                        st.success("데스크탑 이미지가 성공적으로 업데이트되었습니다.")
                        st.rerun()
                else:
                    st.error(f"S3 업로드 실패: {error}")

        with col2:
            st.image(row['image_mobile'], caption="모바일", use_container_width=True)
            mobile_upload_key = f"mobile_{row['id']}"
            uploaded_mobile = st.file_uploader("모바일 이미지 업로드", type=['png', 'jpg', 'jpeg'], key=mobile_upload_key)
            if uploaded_mobile is not None:
                new_filename = generate_filename(uploaded_mobile.type)
                s3_path = f"about_seye/doctors/{new_filename}"

                success, _, error = upload_file_to_s3(
                    uploaded_mobile,
                    s3_path,
                    uploaded_mobile.type
                )

                if success:
                    file_url = f"https://assets.seyeclinic.com/{s3_path}"
                    error = update_medical_staff_image(engine, row['id'], 'image_mobile', file_url)
                    if error:
                        st.error(f"모바일 이미지 URL 업데이트 실패: {error}")
                    else:
                        if mobile_upload_key in st.session_state:
                            del st.session_state[mobile_upload_key]
                        st.success("모바일 이미지가 성공적으로 업데이트되었습니다.")
                        st.rerun()
                else:
                    st.error(f"S3 업로드 실패: {error}")
        with col3:
            with st.form(key=f"medical_staff_form_{row['id']}", border=False):
                director = st.checkbox("총괄원장", value=row['director'] if 'director' in row else False)
                col1, col2 = st.columns(2, border=True)
                with col1:
                    name_ko = st.text_input("name_ko", value=row['name_ko'])
                    position_ko = st.text_input("position_ko", value=row['position_ko'])
                    career_ko = st.text_area("career_ko", value=row['career_ko'],
                                             height=max((row['career_ko'] or '').count('\n') * 23 + 43, 112))
                with col2:
                    name_en = st.text_input("name_en", value=row['name_en'])
                    position_en = st.text_input("position_en", value=row['position_en'])
                    career_en = st.text_area("career_en", value=row['career_en'],
                                             height=max((row['career_en'] or '').count('\n') * 23 + 43, 112))
                col1, col2 = st.columns(2, border=True)
                with col1:
                    name_zh = st.text_input("name_zh", value=row['name_zh'])
                    position_zh = st.text_input("position_zh", value=row['position_zh'])
                    career_zh = st.text_area("career_zh", value=row['career_zh'],
                                             height=max((row['career_zh'] or '').count('\n') * 23 + 43, 112))
                with col2:
                    name_ja = st.text_input("name_ja", value=row['name_ja'])
                    position_ja = st.text_input("position_ja", value=row['position_ja'])
                    career_ja = st.text_area("career_ja", value=row['career_ja'],
                                             height=max((row['career_ja'] or '').count('\n') * 23 + 43, 112))

                col1, col2 = st.columns(2)
                with col1:
                    submitted = st.form_submit_button("저장")
                    if submitted:
                        update_data = {
                            'id': row['id'],
                            'name_ko': None if name_ko == '' else name_ko,
                            'position_ko': None if position_ko == '' else position_ko,
                            'career_ko': None if career_ko == '' else career_ko,
                            'name_en': None if name_en == '' else name_en,
                            'position_en': None if position_en == '' else position_en,
                            'career_en': None if career_en == '' else career_en,
                            'name_zh': None if name_zh == '' else name_zh,
                            'position_zh': None if position_zh == '' else position_zh,
                            'career_zh': None if career_zh == '' else career_zh,
                            'name_ja': None if name_ja == '' else name_ja,
                            'position_ja': None if position_ja == '' else position_ja,
                            'career_ja': None if career_ja == '' else career_ja,
                            'director': director
                        }

                        error = update_medical_staff_data(engine, update_data)
                        if error:
                            st.error(f"데이터 업데이트 실패: {error}")
                        else:
                            st.success("데이터가 성공적으로 업데이트되었습니다.")
                            reset_sort_state()
                            st.rerun()
                with col2:
                    if st.form_submit_button("삭제", type="primary"):
                        error = delete_medical_staff(engine, row['id'])
                        if error:
                            st.error(f"데이터 삭제 실패: {error}")
                        else:
                            st.success("데이터가 성공적으로 삭제되었습니다.")
                            reset_sort_state()
                            st.rerun()


def reset_sort_state():
    """Reset the sort state by updating the sort key and cleaning up previous state."""
    prev_key = f"medical_staff_order_{st.session_state.sort_key}"
    if prev_key in st.session_state:
        del st.session_state[prev_key]
    st.session_state.sort_key += 1


def manage_medical_staff_order(engine, df):
    """Manage the order of medical staff using drag and drop interface."""
    # Create a list of items for the sortable list
    name_counts = {}
    items = []
    id_mapping = {}

    for _, row in df.iterrows():
        name = row['name_ko']
        if name in name_counts:
            name_counts[name] += 1
            display_name = f"{name}_{name_counts[name]}"
        else:
            name_counts[name] = 1
            display_name = name
        items.append(display_name)
        id_mapping[display_name] = row['id']

    # Initialize or get sort key from session state
    if "sort_key" not in st.session_state:
        st.session_state.sort_key = 0

    # Create the sortable list
    sorted_items = sort_items(items, key=f"medical_staff_order_{st.session_state.sort_key}")

    # If the order has changed, update the database
    if sorted_items != items:
        # Convert sorted names back to list of dicts with IDs
        sorted_items_with_ids = [{"id": id_mapping[name], "content": name} for name in sorted_items]
        error = update_medical_staff_order(engine, sorted_items_with_ids)
        if error:
            st.error(f"순서 업데이트 실패: {error}")
            return False
        st.success("순서가 성공적으로 업데이트되었습니다.")
        reset_sort_state()
        st.rerun()

    return True


def create_medical_staff(engine, data):
    """Create a new medical staff member."""
    try:
        query = """
        INSERT INTO public.doctor_profile 
        (id, name_ko, position_ko, career_ko, name_en, position_en, career_en,
         name_zh, position_zh, career_zh, name_ja, position_ja, career_ja,
         director, "order", image_web, image_mobile)
        VALUES 
        ((SELECT COALESCE(MAX(id), 0) + 1 FROM public.doctor_profile),
         :name_ko, :position_ko, :career_ko, :name_en, :position_en, :career_en,
         :name_zh, :position_zh, :career_zh, :name_ja, :position_ja, :career_ja,
         :director, (SELECT COALESCE(MAX("order"), -1) + 1 FROM public.doctor_profile),
         :image_web, :image_mobile)
        RETURNING id
        """
        result, error = run_query(engine, query, data)
        if error:
            return None, error
        if result is not None and not result.empty:
            return result.iloc[0]['id'], None
        return None, "의료진 생성 실패: 결과가 없습니다."
    except Exception as e:
        return None, f"의료진 생성 오류: {str(e)}"


@st.dialog("새 의료진 추가", width="large")
def create_medical_staff_dialog(engine):
    # Initialize session state for image previews if not exists
    if 'web_image_preview' not in st.session_state:
        st.session_state.web_image_preview = None
    if 'mobile_image_preview' not in st.session_state:
        st.session_state.mobile_image_preview = None

    # Image upload sections outside of form
    st.subheader("이미지 업로드")
    col1, col2 = st.columns(2)
    with col1:
        web_image = st.file_uploader("데스크탑 이미지 (필수)", type=['png', 'jpg', 'jpeg'], key="create_web_image")
        if web_image:
            st.session_state.web_image_preview = web_image
        if st.session_state.web_image_preview:
            st.image(st.session_state.web_image_preview, caption="데스크탑 이미지 미리보기", use_container_width=True)

    with col2:
        mobile_image = st.file_uploader("모바일 이미지 (필수)", type=['png', 'jpg', 'jpeg'], key="create_mobile_image")
        if mobile_image:
            st.session_state.mobile_image_preview = mobile_image
        if st.session_state.mobile_image_preview:
            st.image(st.session_state.mobile_image_preview, caption="모바일 이미지 미리보기", use_container_width=True)

    with st.form(key="create_medical_staff_form", border=False):
        col1, col2 = st.columns(2)
        with col1:
            name_ko = st.text_input("이름 (한글) *", help="한글 이름은 필수 입력 항목입니다.")
            position_ko = st.text_input("직책 (한글)")
            career_ko = st.text_area("경력 (한글)")
            name_en = st.text_input("이름 (영문)")
            position_en = st.text_input("직책 (영문)")
            career_en = st.text_area("경력 (영문)")

        with col2:
            name_zh = st.text_input("이름 (중문)")
            position_zh = st.text_input("직책 (중문)")
            career_zh = st.text_area("경력 (중문)")
            name_ja = st.text_input("이름 (일문)")
            position_ja = st.text_input("직책 (일문)")
            career_ja = st.text_area("경력 (일문)")
            director = st.checkbox("총괄원장")

        if st.form_submit_button("생성"):
            if not name_ko:
                st.error("한글 이름은 필수 입력 항목입니다.")
                return
            if not st.session_state.web_image_preview or not st.session_state.mobile_image_preview:
                st.error("데스크탑 이미지와 모바일 이미지는 필수입니다.")
                return

            # Upload web image
            web_filename = generate_filename(st.session_state.web_image_preview.type)
            web_s3_path = f"about_seye/doctors/{web_filename}"
            web_success, _, web_error = upload_file_to_s3(
                st.session_state.web_image_preview,
                web_s3_path,
                st.session_state.web_image_preview.type
            )

            if not web_success:
                st.error(f"데스크탑 이미지 업로드 실패: {web_error}")
                return

            # Upload mobile image
            mobile_filename = generate_filename(st.session_state.mobile_image_preview.type)
            mobile_s3_path = f"about_seye/doctors/{mobile_filename}"
            mobile_success, _, mobile_error = upload_file_to_s3(
                st.session_state.mobile_image_preview,
                mobile_s3_path,
                st.session_state.mobile_image_preview.type
            )

            if not mobile_success:
                st.error(f"모바일 이미지 업로드 실패: {mobile_error}")
                return

            create_data = {
                'name_ko': None if name_ko == '' else name_ko,
                'position_ko': None if position_ko == '' else position_ko,
                'career_ko': None if career_ko == '' else career_ko,
                'name_en': None if name_en == '' else name_en,
                'position_en': None if position_en == '' else position_en,
                'career_en': None if career_en == '' else career_en,
                'name_zh': None if name_zh == '' else name_zh,
                'position_zh': None if position_zh == '' else position_zh,
                'career_zh': None if career_zh == '' else career_zh,
                'name_ja': None if name_ja == '' else name_ja,
                'position_ja': None if position_ja == '' else position_ja,
                'career_ja': None if career_ja == '' else career_ja,
                'director': director,
                'image_web': f"https://assets.seyeclinic.com/{web_s3_path}",
                'image_mobile': f"https://assets.seyeclinic.com/{mobile_s3_path}"
            }

            staff_id, error = create_medical_staff(engine, create_data)
            if error:
                st.error(f"의료진 생성 실패: {error}")
            else:
                st.success("의료진이 성공적으로 생성되었습니다.")
                # Clear image previews from session state
                st.session_state.web_image_preview = None
                st.session_state.mobile_image_preview = None
                reset_sort_state()
                st.rerun()


def medical_staff():
    st.title("의료진 소개 관리")

    engine, db_error = init_postgresql_engine(database="seye")
    if db_error:
        st.error(f"데이터베이스 연결 오류: {db_error}")
        return

    df, error = get_medical_staff_data(engine)
    if error:
        st.error(f"의료진 데이터 조회 오류: {error}")
        return

    # 새 의료진 추가 섹션
    st.subheader("새 의료진 추가")
    st.info("새로운 의료진을 추가할 수 있습니다.")

    # 새 의료진 추가 버튼
    if st.button("새 의료진 추가", type="primary"):
        create_medical_staff_dialog(engine)

    # 순서 관리 섹션
    st.subheader("의료진 순서 관리")
    st.info("드래그 앤 드롭으로 의료진의 순서를 변경할 수 있습니다.")

    if not manage_medical_staff_order(engine, df):
        return

    # 의료진 정보 수정 섹션
    st.subheader("의료진 정보 수정")
    st.info("각 의료진의 정보를 수정할 수 있습니다.")

    # df loop 돌면서 의료진 정보 출력 함수 호출
    for index, row in df.iterrows():
        print_medical_staff_info(engine, row)


if __name__ == "__main__":
    medical_staff()
