import os
import shutil
from collections.abc import Mapping
from dagster import AssetExecutionContext, AutomationCondition, AssetSpec
from dagster_dbt import DbtCliResource, dbt_assets, DagsterDbtTranslator
from typing import Any, Optional

from seye_dagster.config import DBT_MANIFEST_PATH
from seye_dagster.resources import dbt_project

dbt_project.prepare_if_dev()

class SeyeDagsterDbtTranslator(DagsterDbtTranslator):
    def get_automation_condition(
            self, dbt_resource_props: Mapping[str, Any]
    ) -> Optional[AutomationCondition]:
        # 상위 자산이 업데이트되거나 체크가 실패했을 때 트리거
        trigger_condition = (
                AutomationCondition.eager()  # 상위 자산 업데이트시 트리거
                | AutomationCondition.any_checks_match(AutomationCondition.check_failed())  # 또는 체크 실패시 트리거
        )

        # 다음 조건이 모두 충족될 때만 실행:
        # 1. 현재 자산을 필요로 하는 다운스트림 자산이 있음
        # 2. 모든 상위 블로킹 체크가 통과됨
        execution_condition = (
            AutomationCondition.any_downstream_conditions()
            # & AutomationCondition.all_deps_blocking_checks_passed()
        )

        # 트리거 조건과 실행 조건 결합
        return trigger_condition & execution_condition


@dbt_assets(manifest=DBT_MANIFEST_PATH, dagster_dbt_translator=SeyeDagsterDbtTranslator(), pool="dbt_seye_postgres")
def seye_dbt_assets(context: AssetExecutionContext, dbt: DbtCliResource):
    """
    DBT 모델을 빌드하고, 빌드 후 DBT target 디렉토리를 정리합니다.
    """
    result = None
    try:
        result = dbt.cli(["build"], context=context)
        yield from result.stream()
    finally:
        if result and hasattr(result, 'target_path'):
            context.log.info(f"Cleaning up dbt target directory: {result.target_path}")
            if os.path.exists(result.target_path):
                shutil.rmtree(result.target_path)


dbt_source_assets = [
    AssetSpec(key, group_name="external_dbt_sources")
    for key in seye_dbt_assets.dependency_keys
    if len(key.path) > 1 and key.path[0] in ["fdw_crmmarketing_prod__bitnami_wordpress", "fdw_palette_log_prod__public",
                                             "fdw_palette_prod__public", "fdw_seye_prod__external_data"]
]
