from dagster import Definitions, EnvVar
from dagster_slack import SlackResource
from dagster_ssh import SSHResource

from seye_dagster.assets import (
    dbt_assets,
    facebook_ads_assets,
    gangnamunni_assets,
    google_sheets_assets,
    notion_assets,
    sling_assets,
    reserve_with_google_assets)
from seye_dagster.resources import (
    dlt_resource,
    dbt_resource,
    gsheets_resource,
    sling_resource,
    gangnamunni_partner_resource, PostgresResource,
)
from seye_dagster.schedules import all_schedules
from seye_dagster.sensors import report_failure_sensor

all_assets = (
        facebook_ads_assets
        + dbt_assets
        + google_sheets_assets
        + notion_assets
        + sling_assets
        + gangnamunni_assets
        + reserve_with_google_assets
)

defs = Definitions(
    assets=all_assets,
    schedules=all_schedules,
    resources={
        "dlt": dlt_resource,
        "dbt": dbt_resource,
        "postgres": PostgresResource(),
        "postgres_crmmarketing": PostgresResource(database="crmmarketing"),
        "postgres_reserve_with_google": PostgresResource(database="seye_dbt"),
        "gsheets": gsheets_resource,
        "sling": sling_resource,
        "gangnamunni_partner": gangnamunni_partner_resource,
        "slack": SlackResource(token=EnvVar("SLACK_BOT_USER_OAUTH_TOKEN")),
        "ssh_google_generic_feed_sandbox": SSHResource(remote_host="partnerupload.google.com",
                                                       remote_port=19321,
                                                       username=EnvVar("GOOGLE_FEED_SSH_SANDBOX_USERNAME"),
                                                       key_file=EnvVar("GOOGLE_FEED_SSH_KEYFILE_PATH")),
        "ssh_google_generic_feed_production": SSHResource(remote_host="partnerupload.google.com",
                                                          remote_port=19321,
                                                          username=EnvVar("GOOGLE_FEED_SSH_PRODUCTION_USERNAME"),
                                                          key_file=EnvVar("GOOGLE_FEED_SSH_KEYFILE_PATH"))
    },
    sensors=[
        report_failure_sensor,
    ],
)
