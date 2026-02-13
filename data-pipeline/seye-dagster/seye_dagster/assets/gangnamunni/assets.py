import pendulum
from dagster import (
    AssetExecutionContext,
    DailyPartitionsDefinition,
    AssetKey,
    get_dagster_logger,
    AssetSpec,
    BackfillPolicy,
)
from dagster_dlt import dlt_assets, DagsterDltTranslator, DagsterDltResource
from dagster_dlt.translator import DltResourceTranslatorData
from dlt import pipeline

from dlt_sources.gangnamunni import gangnamunni_source
from seye_dagster.resources import GangnamUnniPartnerResource

logger = get_dagster_logger()

daily_partitions = DailyPartitionsDefinition(start_date="2024-11-14", timezone="Asia/Seoul", end_offset=1)


# Define a custom translator to set the schema (optional but good practice)
class GangnamUnniDltTranslator(DagsterDltTranslator):
    def get_asset_spec(self, data: DltResourceTranslatorData) -> AssetSpec:
        return super().get_asset_spec(data).replace_attributes(
            key=AssetKey(["gangnamunni", "raw", data.resource.name]),
            tags={"dlt/source": data.resource.source_name, "dlt/resource": data.resource.name},
            group_name="dlt_gangnamunni",
        )


@dlt_assets(
    dlt_source=gangnamunni_source(),
    dlt_pipeline=pipeline(
        pipeline_name="gangnamunni_consultations_pipeline",
        dataset_name="dlt_gangnamunni",
        destination="postgres",
        progress="log",
    ),
    dagster_dlt_translator=GangnamUnniDltTranslator(),
    name="gangnamunni_consultations",
    partitions_def=daily_partitions,
    backfill_policy=BackfillPolicy.single_run(),
    pool="dlt_gangnamunni",
)
def gangnamunni_consultations_assets(
        context: AssetExecutionContext,
        dlt: DagsterDltResource,
        gangnamunni_partner: GangnamUnniPartnerResource,
):
    """
    Dagster asset definition for loading GangnamUnni consultations using dlt.
    This asset is partitioned daily based on the consultation createTime.
    Uses a single run backfill policy.
    """
    # For single run backfills, get the list of partition time windows
    partition_time_window = context.partition_time_window
    if not partition_time_window:
        # Should not happen in a partitioned context, but handle defensively
        logger.warning("No partition time window found for this run.")
        return

    # Determine the overall start and end date for the entire backfill range
    # Sort windows just in case they are not ordered (though they usually are)
    start_date = pendulum.instance(partition_time_window.start, tz=daily_partitions.timezone)
    end_date = pendulum.instance(partition_time_window.end, tz=daily_partitions.timezone)

    partition_keys = context.partition_keys
    logger.info(
        f"Running dlt pipeline for partitions: {partition_keys} "
        f"(Overall range: {start_date.isoformat()} to {end_date.isoformat()})"
    )

    # Get auth token from the resource instance provided by Dagster
    auth_token = gangnamunni_partner.get_cookies()["Authorization"]

    # Run the DLT pipeline, passing the overall start/end dates
    # The dlt source (consultations_resource) will filter records within this range.
    yield from dlt.run(
        context=context,
        dlt_source=gangnamunni_source(
            auth_token=auth_token,
            start_date=start_date,
            end_date=end_date,
        ),
    )


dlt_gangnamunni_api_assets = [
    AssetSpec(key, group_name="external_gangnamunni_api", tags={"external_resource": "True"})
    for key in [*gangnamunni_consultations_assets.dependency_keys]
]
