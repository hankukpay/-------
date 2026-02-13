import dlt
from dlt.common import pendulum, logger
from dlt.common.time import ensure_pendulum_datetime
from dlt.common.typing import TDataItems, DictStrAny
from facebook_business.adobjects.ad import Ad
from facebook_business.adobjects.adaccount import AdAccount
from typing import Iterator, Sequence

from .helpers import (
    get_data_chunked,
    get_ads_accounts,
    execute_job,
    process_report_item,
)
from .settings import (
    ALL_ACTION_BREAKDOWNS,
    DEFAULT_AD_FIELDS,
    DEFAULT_ADSET_FIELDS,
    DEFAULT_CAMPAIGN_FIELDS,
    DEFAULT_LEAD_FIELDS,
    INSIGHTS_PRIMARY_KEY,
    INSIGHT_FIELDS_TYPES,
    INSIGHTS_BREAKDOWNS_OPTIONS,
    TInsightsLevels,
    TInsightsBreakdownOptions,
    DEFAULT_INSIGHT_FIELDS,
    ALL_ACTION_ATTRIBUTION_WINDOWS,
)

LOCAL_TZ = 'Asia/Seoul'


@dlt.source(name="facebook_ads")
def facebook_ads_meta():
    return ads_accounts, campaigns, ads, ad_sets


@dlt.source(name="facebook_ads")
def facebook_ads_insights(
        date_start_account_tz: str = pendulum.now(LOCAL_TZ).to_date_string(),
        date_end_account_tz: str = pendulum.now(LOCAL_TZ).to_date_string()
):
    return (ads_insights(date_start_account_tz=date_start_account_tz, date_end_account_tz=date_end_account_tz),
            ads_insights_hourly(date_start_account_tz=date_start_account_tz, date_end_account_tz=date_end_account_tz),
            ads_insights_age_and_gender(date_start_account_tz=date_start_account_tz,
                                        date_end_account_tz=date_end_account_tz),
            )


def ads_insights_hourly(
        date_start_account_tz: str = pendulum.now(LOCAL_TZ).to_date_string(),
        date_end_account_tz: str = pendulum.now(LOCAL_TZ).to_date_string()
):
    breakdown: TInsightsBreakdownOptions = "ads_insights_hourly_advertiser"
    resource = (ads_insights(date_start_account_tz=date_start_account_tz, date_end_account_tz=date_end_account_tz,
                             breakdowns=breakdown)
                .with_name("ads_insights_hourly")
                .apply_hints(primary_key=INSIGHTS_PRIMARY_KEY + INSIGHTS_BREAKDOWNS_OPTIONS[breakdown]['fields']))
    resource.pipe_data_from(ads_accounts)
    return resource


def ads_insights_age_and_gender(
        date_start_account_tz: str = pendulum.now(LOCAL_TZ).to_date_string(),
        date_end_account_tz: str = pendulum.now(LOCAL_TZ).to_date_string()
):
    breakdown: TInsightsBreakdownOptions = "ads_insights_age_and_gender"
    resource = (ads_insights(date_start_account_tz=date_start_account_tz, date_end_account_tz=date_end_account_tz,
                             breakdowns=breakdown)
                .with_name("ads_insights_age_and_gender")
                .apply_hints(primary_key=INSIGHTS_PRIMARY_KEY + INSIGHTS_BREAKDOWNS_OPTIONS[breakdown]['fields']))
    resource.pipe_data_from(ads_accounts)
    return resource


@dlt.resource(primary_key="id", write_disposition="replace", max_table_nesting=0)
def ads_accounts(
        account_id: str = dlt.config.value,
        access_token: str = dlt.secrets.value,
        excluded_owner_ids: str = dlt.config.value,
        request_timeout: float = 300.0,
        app_api_version: str = None,
) -> Iterator[TDataItems]:
    excluded_owner_id_list = excluded_owner_ids.split(",")
    for account in get_ads_accounts(account_id, access_token, request_timeout, app_api_version):
        if account["owner"] in excluded_owner_id_list:
            logger.info(f"Skipping account {account['id']}({account['name']})")
            continue
        yield account.export_all_data()


@dlt.transformer(data_from=ads_accounts, primary_key="id", write_disposition="replace", max_table_nesting=0)
def campaigns(
        item: DictStrAny,
        fields: Sequence[str] = DEFAULT_CAMPAIGN_FIELDS,
        states: Sequence[str] = None,
        chunk_size: int = 50,
) -> Iterator[TDataItems]:
    logger.info(f"Getting campaigns for account {item['id']}({item['name']})")
    account = AdAccount(item["id"])
    yield from get_data_chunked(account.get_campaigns, fields, states, chunk_size)


@dlt.transformer(data_from=ads_accounts, primary_key="id", write_disposition="replace", max_table_nesting=0)
def ads(
        item: DictStrAny,
        fields: Sequence[str] = DEFAULT_AD_FIELDS,
        states: Sequence[str] = None,
        chunk_size: int = 50,
) -> Iterator[TDataItems]:
    logger.info(f"Getting ads for account {item['id']}({item['name']})")
    account = AdAccount(item["id"])
    yield from get_data_chunked(account.get_ads, fields, states, chunk_size)


@dlt.transformer(data_from=ads_accounts, primary_key="id", write_disposition="replace", max_table_nesting=0)
def ad_sets(
        item: DictStrAny,
        fields: Sequence[str] = DEFAULT_ADSET_FIELDS,
        states: Sequence[str] = None,
        chunk_size: int = 50,
) -> Iterator[TDataItems]:
    logger.info(f"Getting ad sets for account {item['id']}({item['name']})")
    account = AdAccount(item["id"])
    yield from get_data_chunked(account.get_ad_sets, fields, states, chunk_size)


@dlt.transformer(data_from=ads, primary_key="id", write_disposition="merge", max_table_nesting=0,
                 selected=False)  # Skip this resource by default
def leads(
        items: TDataItems,
        date_start: pendulum.DateTime,
        date_end: pendulum.DateTime,
        fields: Sequence[str] = DEFAULT_LEAD_FIELDS,
        states: Sequence[str] = None,
        chunk_size: int = 50,
) -> Iterator[TDataItems]:
    for item in items:
        ad = Ad(item["id"])
        if item['effective_status'] != 'ACTIVE' and ensure_pendulum_datetime(item['updated_time']) < date_start:
            logger.debug(
                f"Skipping ad {item['id']}({item['name']}) status: {item['effective_status']}, "
                f"updated_time: {item['updated_time']} < {date_start}")
            continue

        logger.info(f"Getting leads for act_{item['account_id']}/ad_{item['id']}({item['name']}), "
                    f"status: {item['effective_status']}, updated_time: {item['updated_time']}, "
                    f"start: {date_start.to_date_string()}, end: {date_end.to_date_string()}")
        yield from get_data_chunked(ad.get_leads, fields, states, chunk_size, params={
            'filtering': [
                {
                    'field': 'time_created',
                    'operator': 'GREATER_THAN_OR_EQUAL',
                    'value': date_start.timestamp(),
                },
                {
                    'field': 'time_created',
                    'operator': 'LESS_THAN',
                    'value': date_end.timestamp(),
                },
            ],
        })


@dlt.transformer(
    data_from=ads_accounts,
    primary_key=INSIGHTS_PRIMARY_KEY,
    write_disposition="merge",
    columns=INSIGHT_FIELDS_TYPES,
    max_table_nesting=0,
)
def ads_insights(
        item: DictStrAny,
        date_start_account_tz: str,
        date_end_account_tz: str,
        fields: Sequence[str] = DEFAULT_INSIGHT_FIELDS,
        time_increment_days: int = 1,
        breakdowns: TInsightsBreakdownOptions = "ads_insights",
        action_breakdowns: Sequence[str] = ALL_ACTION_BREAKDOWNS,
        level: TInsightsLevels = "ad",
        action_attribution_windows: Sequence[str] = ALL_ACTION_ATTRIBUTION_WINDOWS,
        chunk_size: int = 50,
) -> Iterator[TDataItems]:
    account = AdAccount(item["id"])

    logger.info(
        f"Getting insights for account {item['id']}({item['name']}), start: {date_start_account_tz}, "
        f"end: {date_end_account_tz}, increment: {time_increment_days} days")

    query = {
        "level": level,
        "action_breakdowns": list(action_breakdowns),
        "breakdowns": list(
            INSIGHTS_BREAKDOWNS_OPTIONS[breakdowns]["breakdowns"]
        ),
        "limit": chunk_size,
        "fields": list(set(fields)),
        "time_increment": time_increment_days,
        "action_attribution_windows": list(action_attribution_windows),
        "time_range": {
            "since": date_start_account_tz,
            "until": date_end_account_tz,
        }

    }
    job = execute_job(account.get_insights(params=query, is_async=True))
    yield list(map(process_report_item, job.get_result()))
