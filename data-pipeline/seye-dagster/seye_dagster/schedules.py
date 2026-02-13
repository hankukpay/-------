import pytz
from dagster import ScheduleDefinition, define_asset_job, AssetSelection, schedule, ScheduleEvaluationContext, \
    RunRequest
from datetime import timedelta

from seye_dagster.assets.google_sheets.assets_crmmarketing_hospital_leads import monthly_partitions

all_asset_checks_schedule = ScheduleDefinition(
    job=define_asset_job(
        "all_asset_checks_job",
        selection=AssetSelection.all_asset_checks(),
    ),
    cron_schedule="@hourly",
)


@schedule(cron_schedule="0 */2 * * *",
          execution_timezone="Asia/Seoul",
          job=define_asset_job("update_marketing_raw_data",
                               selection=AssetSelection.assets(
                                   "crmmarketing_performance_metrics_to_gsheet",
                                   "crmmarketing_lead_source_to_gsheet"
                               ).upstream())
          )
def update_marketing_raw_data_schedule(context: ScheduleEvaluationContext):
    local_time = context.scheduled_execution_time.astimezone(pytz.timezone('Asia/Seoul'))
    today = local_time.strftime('%Y-%m-%d')
    yesterday = (local_time - timedelta(days=1)).strftime('%Y-%m-%d')
    return RunRequest(
        tags={
            "dagster/asset_partition_range_start": yesterday,
            "dagster/asset_partition_range_end": today,
        }
    )


update_palette_notion_customers_schedule = ScheduleDefinition(
    cron_schedule="0 */12 * * *",
    execution_timezone="Asia/Seoul",
    job=define_asset_job(
        "update_palette_notion_customers",
        selection=AssetSelection.assets(
            "mysql_seye_public/sling/int_palette__notion_customers",
            "palette_current_hospital_active_members"
        ).upstream()
    )
)

update_seye_marketing_lead_schedule = ScheduleDefinition(
    cron_schedule="*/10 * * * *",
    execution_timezone="Asia/Seoul",
    job=define_asset_job(
        "update_seye_marketing_lead",
        selection=AssetSelection.assets("tm_master_google_sheet").upstream(),
    )
)

update_seye_statistics_schedule = ScheduleDefinition(
    cron_schedule="*/10 * * * *",
    execution_timezone="Asia/Seoul",
    job=define_asset_job(
        "update_seye_statistics",
        selection=AssetSelection.assets(
            "mysql_seye_public/sling/tm_booking_stats",
            "mysql_seye_public/sling/seye_orders",
            "mysql_seye_public/sling/seye_prepayments",
            "mysql_seye_public/sling/seye_patient_time_log",
            "mysql_seye_public/sling/base_palette__plan",
            "mysql_seye_public/sling/seye_patients",
            "mysql_seye_public/sling/seye_encounters",
            "seye_orders_and_ticket_purchase_combined",
            "mysql_seye_public/sling/base_seye_public__appointments",
        ).upstream(),
    )
)


@schedule(
    cron_schedule="0 */2 * * *",
    execution_timezone="Asia/Seoul",
    job=define_asset_job(
        "update_gangnamunni_assets",
        selection=AssetSelection.assets(
            "mysql_seye_public/sling/stg_gangnamunni__consultations"
        ).upstream()
    )
)
def update_gangnamunni_assets_schedule(context: ScheduleEvaluationContext):
    local_time = context.scheduled_execution_time.astimezone(pytz.timezone('Asia/Seoul'))
    today = local_time.strftime('%Y-%m-%d')
    yesterday = (local_time - timedelta(days=1)).strftime('%Y-%m-%d')
    return RunRequest(
        tags={
            "dagster/asset_partition_range_start": yesterday,
            "dagster/asset_partition_range_end": today,
        }
    )


@schedule(
    cron_schedule="*/10 * * * *",
    execution_timezone="Asia/Seoul",
    job=define_asset_job(
        "update_crm_hospital_leads",
        selection=AssetSelection.assets(
            "crmmarketing_hospital_leads_to_gsheet"
        ).upstream()
    )
)
def update_crm_hospital_leads_schedule(context: ScheduleEvaluationContext):
    local_time = context.scheduled_execution_time.astimezone(pytz.timezone("Asia/Seoul"))
    today = local_time.date()
    yesterday = today - timedelta(days=1)

    return RunRequest(
        tags={
            "dagster/asset_partition_range_start":
                monthly_partitions.get_partition_key(key=yesterday.replace(day=1)),
            "dagster/asset_partition_range_end":
                monthly_partitions.get_partition_key(key=today.replace(day=1)),
        }
    )


reserve_with_google_feed_schedule = ScheduleDefinition(
    cron_schedule="0 3 * * *",
    execution_timezone="Asia/Seoul",
    job=define_asset_job(
        "reserve_with_google_feed",
        selection=AssetSelection.groups("reserve_with_google").upstream(),
    )
)


@schedule(
    cron_schedule="15 * * * *",
    execution_timezone="Asia/Seoul",
    job=define_asset_job(
        "update_palette_interview_submissions",
        selection=AssetSelection.assets(
            "palette_interview_submissions_to_gsheet"
        ).upstream()
    )
)
def update_palette_interview_submissions_schedule(context: ScheduleEvaluationContext):
    local_time = context.scheduled_execution_time.astimezone(pytz.timezone("Asia/Seoul"))
    today = local_time.date()
    yesterday = today - timedelta(days=1)

    return RunRequest(
        tags={
            "dagster/asset_partition_range_start":
                monthly_partitions.get_partition_key(key=yesterday.replace(day=1)),
            "dagster/asset_partition_range_end":
                monthly_partitions.get_partition_key(key=today.replace(day=1)),
        }
    )


all_schedules = [
    all_asset_checks_schedule,
    update_marketing_raw_data_schedule,
    update_palette_notion_customers_schedule,
    update_seye_marketing_lead_schedule,
    update_seye_statistics_schedule,
    update_gangnamunni_assets_schedule,
    update_crm_hospital_leads_schedule,
    reserve_with_google_feed_schedule,
    update_palette_interview_submissions_schedule,
]
