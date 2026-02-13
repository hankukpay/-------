from datetime import datetime

import pandas as pd
import pytz
import streamlit as st
from palette.google_merchants import get_merchants
from sqlalchemy import text
from utils.db_utils import init_postgresql_engine, run_query
from utils.s3_utils import upload_file_to_s3, generate_unique_key

SEOUL_TZ = pytz.timezone("Asia/Seoul")

ALL_COLUMNS = ['id', 'palette_hospital_id', 'schedule_id', 'ad_image_url', 'request_placeholder_text', 'name']

REQUIRED_COLUMNS = ['palette_hospital_id', 'schedule_id', 'name']


def get_landings(engine):
    query = """
            SELECT *
            FROM public.ad_landings
            ORDER BY id ASC
            """
    try:
        df, error = run_query(engine, query)
        return df
    except Exception as e:
        st.error(f"광고 랜딩 정보를 불러오는 데 실패했습니다: {e}")
        return pd.DataFrame()


def delete_landing(engine, landing_id):
    try:
        with engine.connect() as connection:
            with connection.begin():
                connection.execute(
                    text("DELETE FROM public.ad_landings WHERE id = :id"),
                    {"id": landing_id}
                )
        st.success(f"광고 랜딩 ID {landing_id}가 삭제되었습니다.")
    except Exception as e:
        st.error(f"삭제 중 오류 발생: {e}")


def get_schedules(engine, hospital_id):
    if not hospital_id:
        return pd.DataFrame()
    query = """
            SELECT id,
                   name
            FROM fdw_palette_prod__public.medipass_schedule
            WHERE "hospitalId" = :hospital_id
            ORDER BY name
            """
    try:
        df, error = run_query(engine, query, params={"hospital_id": int(hospital_id)})
        return df
    except Exception as e:
        st.error(f"스케줄 정보를 불러오는 데 실패했습니다: {e}")
        return pd.DataFrame()


def save_landing(engine, landing_data, landing_id=None):
    params = {}
    for col in ALL_COLUMNS:
        if col == 'id': continue
        if col not in landing_data: continue
        value = landing_data.get(col)
        if value == '':
            params[col] = None
        else:
            params[col] = value

    try:
        with engine.connect() as connection:
            if landing_id:
                set_clauses = ", ".join([f'"{k}" = :{k}' for k in params.keys()])
                query = text(f'UPDATE public.ad_landings SET {set_clauses} WHERE id = :id')
                params['id'] = landing_id
            else:
                columns = ", ".join([f'"{k}"' for k in params.keys()])
                placeholders = ", ".join([f':{k}' for k in params.keys()])
                query = text(f'INSERT INTO public.ad_landings ({columns}) VALUES ({placeholders})')

            connection.execute(query, params)
            connection.commit()
        return True
    except Exception as e:
        st.error(f"저장 중 오류 발생: {e}")
        return False


@st.dialog("광고 랜딩 수정/추가", width="large", on_dismiss="rerun")
def ad_landing_form(google_engine, dbt_engine, landing=None):
    is_new = landing is None
    st.subheader("새 랜딩 추가" if is_new else f"Landing ID: {landing['id']} 수정")

    if is_new:
        landing = {col: '' for col in ALL_COLUMNS if col != 'id'}

    merchants_df = get_merchants(dbt_engine).set_index('hospitalId')
    form_data = {}

    c1, c2 = st.columns(2, border=True)

    with c1:
        st.subheader('병원 선택')

        options_list = list(merchants_df.index)
        try:
            current_index = options_list.index(landing.get('palette_hospital_id'))
        except (ValueError, TypeError):
            current_index = None

        selected_hospital_id = st.selectbox(
            "**팔레트 병원 :red[*]**",
            options=options_list,
            index=current_index,
            format_func=lambda x: f"{merchants_df.loc[x, 'merchantName']['ko']} (ID: {x})",
        )

        if selected_hospital_id:
            schedule_df = get_schedules(dbt_engine, selected_hospital_id).set_index('id')
            form_data['palette_hospital_id'] = int(selected_hospital_id)

            options_list = list(schedule_df.index)
            try:
                current_index = options_list.index(landing.get('schedule_id'))
            except (ValueError, TypeError):
                current_index = None

            selected_schedule_id = st.selectbox(
                "**스케쥴 :red[*]**",
                options=options_list,
                index=current_index,
                format_func=lambda x: f"{schedule_df.loc[x, 'name']} (ID: {x})",
            )
            form_data['schedule_id'] = selected_schedule_id
        else:
            st.info("병원을 선택해 주세요.")

        form_data['name'] = st.text_input("**상품명 :red[*]**", value=landing.get('name', ''))
        form_data['request_placeholder_text'] = st.text_input("**요청사항 문구**",
                                                              value=landing.get('request_placeholder_text', ''))

    with c2:
        ad_image = st.file_uploader("광고 이미지", type=["png"])
        if ad_image:
            st.image(image=ad_image)
        elif landing.get('ad_image_url'):
            st.image(image=landing.get('ad_image_url'))
        else:
            st.info("광고 이미지가 없습니다.")

    if st.button("저장"):
        missing_fields = [col for col in REQUIRED_COLUMNS if not form_data.get(col)]
        if missing_fields:
            st.error(f"필수 필드를 입력해주세요: {', '.join(missing_fields)}")
            return

        if ad_image:
            filename = f"crmmarketing/landing_images/{datetime.now(SEOUL_TZ).date()}/{generate_unique_key()}.png"
            if upload_file_to_s3(ad_image, filename):
                form_data['ad_image_url'] = f"https://assets.medipass.me/{filename}"

        landing_id = landing.get('id') if not is_new else None
        if save_landing(google_engine, form_data, landing_id):
            st.success("저장되었습니다.")
            st.rerun()


def ad_landing_page():
    st.title("광고 랜딩 페이지 - 팔레트 예약")
    dbt_engine, error = init_postgresql_engine(database="seye_dbt")
    google_engine, error = init_postgresql_engine(database="reserve_with_google")

    if st.button("새 광고 랜딩 페이지 추가"):
        ad_landing_form(google_engine, dbt_engine)

    landings_df = get_landings(google_engine)
    merchants_df = get_merchants(dbt_engine).set_index('hospitalId')
    if not landings_df.empty:
        col_names = ['ID', '병원명', '광고명', '링크', '수정', '삭제']
        col_widths = [0.5, 1, 1, 1, 0.5, 0.5]

        header_cols = st.columns(col_widths)
        for col, name in zip(header_cols, col_names):
            col.write(f"**{name}**")

        for i, row in landings_df.iterrows():
            row_cols = st.columns(col_widths)
            row_cols[0].write(row['id'])
            row_cols[1].write(merchants_df.loc[row['palette_hospital_id'], 'merchantName']['ko'])
            row_cols[2].write(row['name'])
            link_url = f"https://booking.medipass.me/kakao/{row['palette_hospital_id']}/l/{row['id']}"
            row_cols[3].write(f"[{link_url}]({link_url})")
            if row_cols[4].button("수정", key=f"edit_{row['id']}"):
                landing_data = row.to_dict()
                ad_landing_form(google_engine, dbt_engine, landing=landing_data)
            if row_cols[5].button("삭제", key=f"delete_{row['id']}"):
                delete_landing(google_engine, row['id'])
                st.rerun()
    else:
        st.info("등록된 랜딩 페이지가 없습니다.")


if __name__ == "__main__":
    ad_landing_page()
