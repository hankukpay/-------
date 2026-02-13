import pandas as pd
import streamlit as st
from utils.db_utils import init_postgresql_engine, run_query

ALL_COLUMNS = [
    'id', 'title_ko', 'description_ko', 'tags_ko', 'title_en', 'description_en', 'tags_en',
    'title_zh', 'description_zh', 'tags_zh', 'title_ja', 'description_ja', 'tags_ja',
    'phone_number', 'address_ko', 'address_en', 'operating_hours', 'palette_hospital_id',
    'schedule_id', 'email', 'homepage', 'kakao_link', 'line_link',
    'whatsapp_link', 'wechat_link', 'entity_name', 'entity_telephone', 'entity_url',
    'entity_location_latitude', 'entity_location_longitude', 'entity_address',
    'entity_country', 'entity_locality', 'entity_region', 'entity_postal_code',
    'entity_street_address', 'entity_maps_link'
]

REQUIRED_COLUMNS = [
    'title_ko', 'palette_hospital_id', 'schedule_id', 'entity_name',
    'entity_telephone', 'entity_url', 'entity_location_latitude',
    'entity_location_longitude', 'entity_address', 'entity_maps_link'
]


def get_merchants(engine):
    query = '''SELECT *
               FROM fdw_palette_prod__public.planner_partner
               where type = 'GOOGLE'
                 and "deletedAt" is null
               ORDER BY "createdAt" ASC'''
    try:
        df, error = run_query(engine, query)
        return df
    except Exception as e:
        st.error(f"Merchants 정보를 불러오는 데 실패했습니다: {e}")
        return pd.DataFrame()


def get_palette_hospitals(engine):
    query = """
            select distinct
            on ("hospitalId")
                "hospitalId" as hospital_id,
                name
            from fdw_palette_prod__public.hospital_info
            order by "hospitalId", "appliedDate" desc
            """
    try:
        df, error = run_query(engine, query)
        df = df.sort_values(by='name').reset_index(drop=True)
        return df
    except Exception as e:
        st.error(f"팔레트 병원 정보를 불러오는 데 실패했습니다: {e}")
        return pd.DataFrame()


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


def get_schedule_tags(engine, schedule_id):
    if not schedule_id:
        return pd.DataFrame()
    query = """
            SELECT st.id,
                   st.name
            FROM fdw_palette_prod__public.schedule_tag st
                     INNER JOIN fdw_palette_prod__public.schedule_to_tag_map_entity stm ON st.id = stm."tagId"
            WHERE stm."scheduleId" = :schedule_id
            ORDER BY st.name
            """
    try:
        df, error = run_query(engine, query, params={"schedule_id": int(schedule_id)})
        return df
    except Exception as e:
        st.error(f"스케줄 태그 정보를 불러오는 데 실패했습니다: {e}")
        return pd.DataFrame()


@st.dialog("Merchant 정보 미리보기", width="large")
def merchant_form(google_engine, dbt_engine, merchant=None):
    hospitals_df = get_palette_hospitals(dbt_engine)
    form_data = {}

    c1, c2 = st.columns(2, border=True)

    # TODO Tags
    with c1:
        st.subheader("기본 정보 (한글)")
        form_data['title_ko'] = st.text_input("**상호 (ko) :red[*]**",
                                              value=merchant.get('merchantName', '')['ko'])
        form_data['description_ko'] = st.text_area("설명 (ko)", value=merchant.get('description', '')['ko'])

    with c2:
        st.subheader("기본 정보 (영어)")
        form_data['title_en'] = st.text_input("상호 (en)", value=merchant.get('merchantName', '')['en'])
        form_data['description_en'] = st.text_area("설명 (en)", value=merchant.get('description', '')['en'])

    c1, c2 = st.columns(2, border=True)
    with c1:
        st.subheader("기본 정보 (중국어)")
        form_data['title_zh'] = st.text_input("상호 (zh)", value=merchant.get('merchantName', '')['zh'])
        form_data['description_zh'] = st.text_area("설명 (zh)", value=merchant.get('description', '')['zh'])

    with c2:
        st.subheader("기본 정보 (일본어)")
        form_data['title_ja'] = st.text_input("상호 (ja)", value=merchant.get('merchantName', '')['ja'])
        form_data['description_ja'] = st.text_area("설명 (ja)", value=merchant.get('description', '')['ja'])

    with st.container(border=True):
        st.subheader("Google 연동 정보")
        form_data['entity_name'] = st.text_input("**구글맵 상호 :red[*]**", value=merchant.get('googleName', ''))
        form_data['entity_telephone'] = st.text_input("**구글맵 전화번호 :red[*]**",
                                                      value=merchant.get('telNo', ''))
        form_data['entity_url'] = st.text_input("**구글맵 홈페이지 :red[*]**", value=merchant.get('homepage', ''))
        form_data['entity_maps_link'] = st.text_input("**구글맵 링크 :red[*]**", value=merchant.get('googleLink', ''))
        form_data['entity_address'] = st.text_input("**구글맵 주소 (ko) :red[*]**", value=merchant.get('addressKo', ''))
        form_data['address_en'] = st.text_input("영문 주소 (en)", value=merchant.get('addressEn', ''))

        latitude, longitude = merchant.get('latitude', ''), merchant.get('longitude', '')
        if latitude and longitude:
            latitude, longitude = str(latitude), str(longitude)
            latitude_longitude = f"{latitude},{longitude}"
        else:
            latitude_longitude = ''
        form_data['latitude_longitude'] = st.text_input("**구글맵 위도,경도 :red[*]**", value=latitude_longitude)

    c1, c2 = st.columns(2, border=True)
    with c1:
        st.subheader("메일 발송 정보")
        form_data['email'] = st.text_input("이메일", value=merchant.get('email', ''))
        form_data['kakao_link'] = st.text_input("카카오 링크", value=merchant.get('kakaoLink', ''))
        form_data['line_link'] = st.text_input("라인 링크", value=merchant.get('lineLink', ''))
        form_data['whatsapp_link'] = st.text_input("WhatsApp 링크", value=merchant.get('whatsAppLink', ''))
        form_data['wechat_link'] = st.text_input("WeChat 링크", value=merchant.get('wechatLink', ''))

    with c2:
        st.subheader("팔레트 연동 정보")

        # Select hospital
        hospital_options = hospitals_df.set_index('hospital_id')['name']
        options_list = list(hospital_options.index)
        try:
            current_index = options_list.index(int(merchant.get('hospitalId')))
        except (ValueError, TypeError):
            current_index = None

        selected_hospital_id = st.selectbox(
            "**팔레트 병원 :red[*]**",
            options=options_list,
            index=current_index,
            format_func=lambda x: f"{hospital_options[x]} ({x})"
        )
        form_data['palette_hospital_id'] = selected_hospital_id

        # Select schedule
        schedule_df = get_schedules(dbt_engine, selected_hospital_id)
        selected_schedule_id = None
        if not schedule_df.empty:
            schedule_options = schedule_df.set_index('id')['name']
            schedule_options_list = list(schedule_options.index)
            try:
                current_index = schedule_options_list.index(int(merchant.get('scheduleId')))
            except (ValueError, TypeError):
                current_index = None

            selected_schedule_id = st.selectbox(
                "**스케쥴 :red[*]**",
                options=schedule_options_list,
                index=current_index,
                format_func=lambda x: f"{schedule_options[x]} ({x})"
            )
            form_data['schedule_id'] = selected_schedule_id
        elif selected_hospital_id:
            st.error('설정된 스케줄이 없습니다.')
        else:
            st.info('병원을 선택해 주세요.')


def google_merchants():
    st.title("Google Merchant 관리")
    dbt_engine, error = init_postgresql_engine(database="seye_dbt")

    hospitals_df = get_palette_hospitals(dbt_engine)
    merchants_df = get_merchants(dbt_engine)
    st.subheader(f"등록된 Merchants (총 {len(merchants_df):,}개)")

    if not merchants_df.empty:
        hospital_names = hospitals_df.set_index('hospital_id')['name']
        # Header
        col_names = ['생성일', 'ID', '상호 (ko)', '구글맵 상호', '팔레트 병원', '상세보기']
        col_widths = [0.5, 0.5, 1.5, 1.5, 1, 0.5, 0.5]
        header_cols = st.columns(col_widths)
        for col, name in zip(header_cols, col_names):
            col.write(f"**{name}**")

        for i, row in merchants_df.iterrows():
            row_cols = st.columns(col_widths)
            hospital_id = row['hospitalId']
            link_url = f"https://booking.medipass.me/google/{hospital_id}"
            row_cols[0].write(row['createdAt'].date())
            row_cols[1].write(hospital_id)
            row_cols[2].write(f"[{row['merchantName']['ko']}]({link_url})")
            row_cols[3].write(row['googleName'])

            pltt_link_url = f"https://app.pltt.cloud/main/{hospital_id}/planner/planner-schedule"
            hospital_name = hospital_names.get(int(hospital_id), "알 수 없음")
            row_cols[4].write(f"[{hospital_name} ({hospital_id})]({pltt_link_url})")

            if row_cols[5].button("미리보기", key=f"edit_{hospital_id}"):
                merchant_data = row.to_dict()
                merchant_form(dbt_engine, dbt_engine, merchant=merchant_data)

    else:
        st.info("등록된 Merchant가 없습니다.")


if __name__ == "__main__":
    google_merchants()
