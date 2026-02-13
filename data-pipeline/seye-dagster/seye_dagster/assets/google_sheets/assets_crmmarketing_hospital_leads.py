import pandas as pd
from dagster import asset, AssetExecutionContext, MonthlyPartitionsDefinition, BackfillPolicy

from seye_dagster.resources import PostgresResource, GoogleSheetsResource
from seye_dagster.utils.gsheet_utils import write_grouped_sheets, execute_with_retry

EDITOR_USER_EMAILS = ["palette-crm-service@palette-463809.iam.gserviceaccount.com", "minkyoo.cha@medibloc.org"]

monthly_partitions = MonthlyPartitionsDefinition(
    start_date="2023-11-01",
    timezone='Asia/Seoul',
    end_offset=1,
)


@asset(
    name="crmmarketing_hospital_leads_to_gsheet",
    group_name="google_sheets",
    kinds={"googlesheets"},
    deps=["crmmarketing_hospital_leads"],
    partitions_def=monthly_partitions,
    backfill_policy=BackfillPolicy.single_run(),
)
def crmmarketing_hospital_leads_to_gsheet(
        context: AssetExecutionContext,
        postgres: PostgresResource,
        postgres_crmmarketing: PostgresResource,
        gsheets: GoogleSheetsResource,
) -> None:
    client = gsheets.get_client()

    df_hospitals = pd.read_sql(
        "SELECT hospital_name, google_sheet_id, is_active FROM crmmarketing.hospitals",
        postgres_crmmarketing.get_engine()
    )
    if df_hospitals.empty:
        context.log.info(f"Lead 전달 병원이 없습니다.")
        return

    df_hospitals = df_hospitals[df_hospitals["is_active"] == True]
    hospitals = dict(zip(df_hospitals["hospital_name"], df_hospitals["google_sheet_id"]))
    start = context.partition_time_window.start
    end = context.partition_time_window.end
    df_leads = pd.read_sql(
        """
            SELECT *
            FROM dbt.crmmarketing_hospital_leads
            WHERE created_at_tz >= %(start)s
              AND created_at_tz < %(end)s
            ORDER BY created_at_tz
        """,
        postgres.get_engine(),
        params={"start": start, "end": end}
    )
    if df_leads.empty:
        context.log.info(f"전체 병원에 기간({start}-{end}) 동안 리드 없음 -> Skip")
        return

    df_leads['시간'] = df_leads['created_at_tz'].dt.tz_convert('Asia/Seoul').dt.strftime('%m-%d %H:%M')
    df_leads['month'] = df_leads['created_at_tz'].dt.tz_convert('Asia/Seoul').dt.strftime('%Y_%m')

    for hospital_name, sheet_id in hospitals.items():
        df_h = df_leads[df_leads["광고주"] == hospital_name]
        if df_h.empty:
            context.log.info(f"[{hospital_name}] 기간({start}-{end}) 동안 리드 없음 -> Skip")
            continue

        spreadsheet = execute_with_retry(
            client.open_by_key,
            context,
            f"Opening spreadsheet for {hospital_name} (ID: {sheet_id})",
            key=sheet_id,
        )

        write_grouped_sheets(
            df_h,
            spreadsheet=spreadsheet,
            group_by="month",
            prefix=f"{hospital_name}_",
            context=context,
            editor_users_emails=EDITOR_USER_EMAILS,
            extra_cols=3,
            extra_headers=["결과", "상담사", "상담내용"],
            select_columns=[
                "시간",
                "광고주",
                "광고상품",
                "이름",
                "연락처",
                "단가",
                "요청사항",
                "상태",
            ],
            clear_before_update=False,
            sort_sheets=True,
            column_formats={
                "시간": {"width": 128, "wrap": "WRAP"},
                "광고주": {"width": 128, "wrap": "WRAP"},
                "광고상품": {"width": 256, "wrap": "WRAP"},
                "이름": {"width": 128, "wrap": "WRAP"},
                "연락처": {"width": 128, "wrap": "WRAP"},
                "단가": {"width": 64, "wrap": "WRAP"},
                "요청사항": {"width": 512, "wrap": "WRAP"},
                "상태": {"width": 128, "wrap": "WRAP", "validation": ["연락대기", "중복(7일)", "결번"]},
                "결과": {"width": 128, "wrap": "WRAP",
                       "validation": ["예약접수성공", "예약접수실패", "내원성공", "예약접수취소", "재연락요청", "부재1차", "부재2차", "부재3차",
                                      "부재4차", "부재5차", "부재6차", "부재7차", "타겟오류", "본인이연락", "내원부도"]},
                "상담사": {"width": 64, "wrap": "WRAP"},
                "상담내용": {"width": 512, "wrap": "WRAP"},
            },

        )
        context.log.info(f"[{hospital_name}] 구글시트 업데이트 완료")
