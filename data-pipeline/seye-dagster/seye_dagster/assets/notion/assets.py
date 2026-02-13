from dagster import AssetExecutionContext, AssetSpec
from dagster_dlt.translator import DltResourceTranslatorData
from dagster_embedded_elt.dlt import dlt_assets, DagsterDltResource, DagsterDltTranslator
from dlt import pipeline

from dlt_sources.notion import notion_databases


class CustomDagsterDltTranslator(DagsterDltTranslator):
    def get_asset_spec(self, data: DltResourceTranslatorData) -> AssetSpec:
        return super().get_asset_spec(data).replace_attributes(
            tags={"dlt/source": data.resource.source_name, "dlt/resource": data.resource.name},
        )


@dlt_assets(
    dlt_source=notion_databases(database_ids=[
        {"id": "938aec52f21c449d9dea3d18ca719312", "use_name": "palette_customers"},
        {"id": "183b7b9514a0802da62fc151fda911bd", "use_name": "palette_contracts"},
        {"id": "13fb7b9514a080899bcbd2ec63d95a6a", "use_name": "palette_migration"},
        {"id": "6535b2d765c64eb1b720e47827ee028e", "use_name": "palette_cx_cs"},
    ]),
    dlt_pipeline=pipeline(
        pipeline_name="notion",
        dataset_name="dlt_notion",
        destination="postgres",
        progress="log",
    ),
    dagster_dlt_translator=CustomDagsterDltTranslator(),
    name="notion",
    group_name="dlt_notion",
    pool='dlt_notion',
)
def dagster_notion_database_assets(context: AssetExecutionContext, dlt: DagsterDltResource):
    yield from dlt.run(context=context)


dlt_notion_api_assets = [AssetSpec(key, group_name="external_notion_api", tags={"external_resource": "True"}) for key in
                         dagster_notion_database_assets.dependency_keys]
