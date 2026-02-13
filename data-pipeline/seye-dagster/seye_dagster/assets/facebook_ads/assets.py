from dagster import AssetExecutionContext, DailyPartitionsDefinition, AssetSpec, BackfillPolicy
from dagster_dlt.translator import DltResourceTranslatorData
from dagster_embedded_elt.dlt import dlt_assets, DagsterDltResource, DagsterDltTranslator
from dlt import pipeline

from dlt_sources.facebook_ads import facebook_ads_meta, facebook_ads_insights

daily_partitions = DailyPartitionsDefinition(start_date="2025-01-01", timezone="Asia/Seoul", end_offset=1)


class CustomDagsterDltTranslator(DagsterDltTranslator):
    def get_asset_spec(self, data: DltResourceTranslatorData) -> AssetSpec:
        return super().get_asset_spec(data).replace_attributes(
            tags={"dlt/source": data.resource.source_name, "dlt/resource": data.resource.name},
        )


@dlt_assets(
    dlt_source=facebook_ads_meta(),
    dlt_pipeline=pipeline(
        pipeline_name="facebook_ads_meta",
        dataset_name="dlt_facebook_ads",
        destination="postgres",
        progress="log",
    ),
    dagster_dlt_translator=CustomDagsterDltTranslator(),
    name="facebook_ads_meta",
    group_name="dlt_facebook_ads",
    pool='dlt_facebook_ads_meta',
)
def dagster_facebook_ads_meta_assets(context: AssetExecutionContext, dlt: DagsterDltResource):
    yield from dlt.run(context=context)


@dlt_assets(
    dlt_source=facebook_ads_insights(),
    dlt_pipeline=pipeline(
        pipeline_name="facebook_ads_insights",
        dataset_name="dlt_facebook_ads",
        destination="postgres",
        progress="log",
    ),
    dagster_dlt_translator=CustomDagsterDltTranslator(),
    name="facebook_ads_insights",
    group_name="dlt_facebook_ads",
    partitions_def=daily_partitions,
    backfill_policy=BackfillPolicy.single_run(),
    pool='dlt_facebook_ads_insights',
)
def dagster_facebook_ads_insights_assets(context: AssetExecutionContext, dlt: DagsterDltResource):
    date_start = context.partition_key_range.start
    date_end = context.partition_key_range.end
    yield from dlt.run(context=context,
                       dlt_source=facebook_ads_insights(date_start_account_tz=date_start, date_end_account_tz=date_end))


dlt_facebook_api_assets = [
    AssetSpec(key, group_name="external_facebook_api", tags={"external_resource": "True"}) for key in
    [*dagster_facebook_ads_meta_assets.dependency_keys, *dagster_facebook_ads_insights_assets.dependency_keys]
]
