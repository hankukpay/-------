from dagster import AssetExecutionContext, AssetSpec, AssetKey
from dagster_dlt.translator import DltResourceTranslatorData
from dagster_embedded_elt.dlt import dlt_assets, DagsterDltTranslator, DagsterDltResource
from dagster_sling import SlingResource, sling_assets, DagsterSlingTranslator
from dlt import pipeline

from dlt_sources.seye_db import dlt_seye_dbt_sources


class CustomDagsterSlingTranslator(DagsterSlingTranslator):
    def __init__(self):
        super().__init__(target_prefix="mysql_seye_public")

    def get_asset_spec(self, stream_definition):
        # Get the default asset spec
        default_spec = super().get_asset_spec(stream_definition)

        # Add custom tags to the asset
        return default_spec.replace_attributes(
            group_name="mysql_seye_public__sling",
        )


@sling_assets(
    replication_config={
        "source": "SEYE_POSTGRES",
        "target": "SEYE_PUBLIC_ACCESSIBLE_MYSQL",
        "defaults": {
            "mode": "full-refresh",
            "object": "sling.{stream_table}",
        },
        "streams": {
            "dbt.tm_booking_stats": {"object": "sling.tm_booking_stats",
                                     "meta": {"dagster": {"deps": "tm_booking_stats"}}},
            "dbt.seye_orders": {"object": "sling.seye_orders",
                                "meta": {"dagster": {"deps": "seye_orders"}}},
            "dbt.seye_prepayments": {"object": "sling.seye_prepayments",
                                     "meta": {"dagster": {"deps": "seye_prepayments"}}},
            "dbt.base_palette__plan": {"object": "sling.base_palette__plan",
                                       "meta": {"dagster": {"deps": "base_palette__plan"}}},
            "dbt.seye_patient_time_log": {"object": "sling.seye_patient_time_log",
                                          "meta": {"dagster": {"deps": "seye_patient_time_log"}}},
        },
        "env": {
            "SLING_LOADED_AT_COLUMN": "true",
        }
    },
    dagster_sling_translator=CustomDagsterSlingTranslator(),
    name="sling_seye_public_assets",
    pool="sling_seye_postgres",
)
def dagster_sling_assets(context: AssetExecutionContext, sling: SlingResource):
    yield from sling.replicate(context=context)


class CustomDagsterDltTranslator(DagsterDltTranslator):
    def get_asset_spec(self, data: DltResourceTranslatorData) -> AssetSpec:
        asset_spec = super().get_asset_spec(data)

        asset_spec = asset_spec.replace_attributes(
            tags={"dlt/source": data.resource.source_name, "dlt/resource": data.resource.name},
            key=AssetKey(['mysql_seye_public', 'sling', data.resource.name]),
            deps=[data.resource.name],
        )

        return asset_spec


@dlt_assets(
    dlt_source=dlt_seye_dbt_sources.with_resources("seye_patients", "seye_encounters", "int_palette__notion_customers",
                                                   "stg_gangnamunni__consultations", "base_seye_public__appointments"),
    dlt_pipeline=pipeline(
        pipeline_name="transfer_seye_dbt_to_seye_public",
        dataset_name="sling",
        destination="sqlalchemy",
        progress="log",
    ),
    dagster_dlt_translator=CustomDagsterDltTranslator(),
    name="dlt_seye_public_assets",
    group_name="mysql_seye_public__sling",
    pool="dlt_seye_postgres",
)
def dagster_dlt_seye_transfer_assets(context: AssetExecutionContext, dlt: DagsterDltResource):
    yield from dlt.run(context=context, write_disposition='replace')
