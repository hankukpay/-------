import pandas as pd
import time
from dagster import asset, AssetExecutionContext, MonthlyPartitionsDefinition, BackfillPolicy

from seye_dagster.resources import PostgresResource, GoogleSheetsResource
from seye_dagster.utils.gsheet_utils import execute_with_retry, write_grouped_sheets

EDITOR_USER_EMAILS = ["palette-crm-service@palette-463809.iam.gserviceaccount.com", "minkyoo.cha@medibloc.org"]

monthly_partitions = MonthlyPartitionsDefinition(
    start_date="2023-11-01",
    timezone='Asia/Seoul',
    end_offset=1,
)

hospitals = [
    {
        'hospital_id': '3756',
        'sheet_id': '1PfWLrJWAcIj_zig8lSDC8ei1CIdSFyKVyc_k7d1hEwQ',
    },
    {
        'hospital_id': '1246',
        'sheet_id': '14fyEvbe77nQE-uJybtKX9ecVzLIaEbJ0PUYpNCeXwsk'
    },
    {
        'hospital_id': '5009',
        'sheet_id': '1sFQqI4vnXAeKNWQUP0EL2o1T0C3A72DAC2uV51CSxC4'
    }
]


@asset(
    name="palette_interview_submissions_to_gsheet",
    group_name="google_sheets",
    kinds={"googlesheets"},
    deps=["palette_interview_submissions"],
    partitions_def=monthly_partitions,
    backfill_policy=BackfillPolicy.single_run(),
)
def palette_interview_submissions_to_gsheet(
        context: AssetExecutionContext,
        postgres: PostgresResource,
        gsheets: GoogleSheetsResource,
) -> None:
    client = gsheets.get_client()

    start = context.partition_time_window.start
    end = context.partition_time_window.end

    df = pd.read_sql(
        """
            SELECT 
                *
            FROM dbt.palette_interview_submissions
            WHERE submit_at >= %(start)s
              AND submit_at < %(end)s
            ORDER BY submit_at
        """,
        postgres.get_engine(),
        params={"start": start, "end": end}
    )
    if df.empty:
        context.log.info(f"전체 병원에 기간({start}-{end}) 동안 문진 없음 -> Skip")

    df['시간'] = df['submit_at'].dt.tz_convert('Asia/Seoul').dt.strftime('%m-%d %H:%M')
    df['month'] = df['submit_at'].dt.tz_convert('Asia/Seoul').dt.strftime('%Y_%m')
    df['hospital_id'] = df['hospital_id'].astype(str)
    df['이름'] = df['patient_name']
    df['전화'] = df['patient_phone']

    for hospital in hospitals:
        hospital_id = hospital['hospital_id']
        sheet_id = hospital['sheet_id']

        hospital_df = df[df['hospital_id'] == hospital_id].copy()
        if hospital_df.empty:
            context.log.info(f"병원 ID {hospital_id}에 기간({start}-{end}) 동안 문진 없음 -> Skip")
            continue

        encounter_mask = hospital_df['patient_id'].notna() & hospital_df['encounter_id'].notna()
        hospital_df.loc[encounter_mask, '접수링크'] = \
            (f"https://app.pltt.cloud/main/{hospital_id}/diagnosis/chart?p="
             + hospital_df['patient_id'].astype('Int64').astype(str)
             + "&e=" + hospital_df['encounter_id'].astype('Int64').astype(str))

        plan_mask = hospital_df['plan_id'].notna()
        hospital_df.loc[plan_mask, '플랜링크'] = \
            (f"https://app.pltt.cloud/main/{hospital_id}/planner/planner-schedule?planId="
             + hospital_df['plan_id'].astype('Int64').astype(str))

        for _, group_df in hospital_df.groupby(['interview_id'], sort=False):
            def expand_answers(answers_list):
                if isinstance(answers_list, list):
                    return {item['Q']: item['A'] for item in answers_list}
                return {}

            answers_df = group_df['answers'].apply(expand_answers).apply(pd.Series)
            expanded_df = pd.concat([group_df.drop(columns=['answers']), answers_df], axis=1)
            expanded_df = expanded_df.fillna('')

            question_columns = list(answers_df.columns)

            spreadsheet = execute_with_retry(
                client.open_by_key,
                context,
                f"Opening spreadsheet for {hospital_id} (ID: {sheet_id})",
                key=sheet_id,
            )

            write_grouped_sheets(
                expanded_df,
                spreadsheet=spreadsheet,
                group_by=['month', 'interview_name', 'interview_id'],
                prefix="",
                context=context,
                editor_users_emails=EDITOR_USER_EMAILS,
                select_columns=["시간", "이름", "전화", "접수링크", "플랜링크"] + question_columns,
                clear_before_update=True,
                sort_sheets=True,
                column_formats={
                    "시간": {"width": 128, "wrap": "WRAP"},
                    "이름": {"width": 128, "wrap": "WRAP"},
                    "전화": {"width": 128, "wrap": "WRAP"},
                    "접수링크": {"width": 256, "wrap": "WRAP"},
                    "플랜링크": {"width": 256, "wrap": "WRAP"},
                    **{q_col: {"width": 256, "wrap": "WRAP"} for q_col in question_columns},
                }
            )
            time.sleep(60)

        context.log.info(f"[{hospital_id}] 구글시트 업데이트 완료")
