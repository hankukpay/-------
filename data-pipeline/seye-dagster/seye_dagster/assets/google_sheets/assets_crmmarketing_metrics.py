import pandas as pd
from dagster import asset, AssetExecutionContext

from seye_dagster.resources import PostgresResource, GoogleSheetsResource
from seye_dagster.utils.gsheet_utils import write_grouped_sheets, execute_with_retry

SERVICE_ACCOUNT_EMAIL = "palette-crm-service@palette-463809.iam.gserviceaccount.com"
SHEET_KEY = '18AEBrPM-IBfs3nGAQLLdcguYnz_T6b5xE_3Y_KZdpsM'


@asset(
    name="crmmarketing_performance_metrics_to_gsheet",
    group_name="google_sheets",
    kinds={"googlesheets"},
    deps=["crmmarketing_performance_metrics"],
)
def crmmarketing_performance_metrics_to_gsheet(
        context: AssetExecutionContext,
        postgres: PostgresResource,
        gsheets: GoogleSheetsResource,
) -> None:
    """
    CRM 마케팅 성과 지표를 Google Sheets로 내보냅니다.
    """
    # Google 스프레드시트 접근
    client = gsheets.get_client()
    spreadsheet = execute_with_retry(
        client.open_by_key,
        context,
        f"Opening spreadsheet crmmarketing_performance_metrics (ID: {SHEET_KEY})",
        key=SHEET_KEY,
    )

    # 구체화된 모델에서 데이터 가져오기 (이전 달 시작일부터, Asia/Seoul 타임존 기준)
    query = """
    SELECT *
    FROM dbt.crmmarketing_performance_metrics
    WHERE date_start_tz AT TIME ZONE 'Asia/Seoul' 
          >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
    ORDER BY date_start_tz DESC,
             campaign_name collate "C",
             adset_name collate "C",
             ad_name collate "C"
    """
    df = pd.read_sql(query, postgres.get_engine())
    df.fillna("", inplace=True)

    df['date'] = df['date_start_tz'].dt.tz_convert('Asia/Seoul').dt.strftime('%Y-%m-%d')
    df['month'] = df['date_start_tz'].dt.tz_convert('Asia/Seoul').dt.strftime('%Y_%m')

    df['campaign_head'] = df['campaign_name'].apply(lambda x: x.split('_')[0] if '_' in x else x)
    df['campaign_subhead'] = df['campaign_name'].apply(
        lambda x: '_'.join(x.split('_')[:2]) if len(x.split('_')) > 1 else ''
    )

    df['agent_name'] = df['agent_name'].replace('', pd.NA)
    df['service_name'] = df['service_name'].replace('', pd.NA)
    df['agent_name'] = df['agent_name'].fillna(df.groupby('campaign_subhead')['agent_name'].transform('first'))
    df['service_name'] = df['service_name'].fillna(df.groupby('campaign_subhead')['service_name'].transform('first'))
    df.fillna("", inplace=True)

    write_grouped_sheets(
        df,
        spreadsheet,
        group_by="month",
        prefix="Conversion_Metrics_",
        context=context,
        editor_users_emails=[SERVICE_ACCOUNT_EMAIL],
        select_columns=[
            'date',
            'campaign_head',
            'campaign_subhead',
            'campaign_name',
            'adset_name',
            'ad_name',
            'agent_name',
            'service_name',
            'impressions',
            'clicks',
            'spend',
            'total_submissions',
            'valid_submissions',
            'total_submissions_revenue',
            'valid_submissions_revenue',
        ],
        sort_sheets=True,
    )
    context.log.info(f"총 {len(df)}행의 데이터가 {len(df['month'].unique())}개의 월별 시트에 업데이트 되었습니다")


@asset(
    name="crmmarketing_lead_source_to_gsheet",
    group_name="google_sheets",
    kinds={"googlesheets"},
    deps=["crmmarketing_lead_source"],
)
def crmmarketing_lead_source_to_gsheet(
        context: AssetExecutionContext,
        postgres: PostgresResource,
        gsheets: GoogleSheetsResource,
) -> None:
    """
    CRM 마케팅 리드 소스 데이터를 Google Sheets로 내보냅니다.
    """
    # Google 스프레드시트 접근
    client = gsheets.get_client()
    spreadsheet = execute_with_retry(
        client.open_by_key,
        context,
        f"Opening spreadsheet crmmarketing_lead_source (ID: {SHEET_KEY})",
        key=SHEET_KEY,
    )

    query = """
    SELECT * 
    FROM dbt.crmmarketing_lead_source
    WHERE created_at_utc AT TIME ZONE 'Asia/Seoul'
          >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month')
    ORDER BY created_at_utc DESC
    """
    df = pd.read_sql(query, postgres.get_engine())

    df.fillna("", inplace=True)

    df['date'] = df['created_at_utc'].dt.tz_convert('Asia/Seoul').dt.strftime('%Y-%m-%d')
    df['month'] = df['created_at_utc'].dt.tz_convert('Asia/Seoul').dt.strftime('%Y_%m')
    df['plan_start_at_kst'] = df['plan_start_at_kst'].dt.strftime('%Y-%m-%d %H:%M:%S')
    df['plan_start_at_kst'] = df['plan_start_at_kst'].astype(object).replace({pd.NaT: ""})

    write_grouped_sheets(
        df,
        spreadsheet,
        group_by="month",
        prefix="Lead_Source_",
        context=context,
        editor_users_emails=[SERVICE_ACCOUNT_EMAIL],
        select_columns=[
            'lead_id',
            'date',
            'agent',
            'service',
            'price',
            'booking_status',
            'source_type',
            'customer_name',
            'customer_phone',
            'meta_ad_name',
            'utm_source',
            'plan_status_ko',
            'plan_start_at_kst',
            'encounter_id',
            'payment_excluding_discount_and_prepayment',
            'lead_mapping_type',
            'total_visits',
            'payment_total',
            'tm_status',
        ],
        sort_sheets=True,
    )
    context.log.info(f"총 {len(df)}행의 데이터가 {len(df['month'].unique())}개의 월별 시트에 업데이트되었습니다")
