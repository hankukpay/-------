from dagster import EnvVar
from dagster_dbt import DbtCliResource, DbtProject

from seye_dagster.config import DBT_PROJECT_DIR, DBT_PROFILE, DBT_DEFAULT_TARGET, DBT_PROFILES_DIR

dbt_project = DbtProject(
    project_dir=DBT_PROJECT_DIR,
    profiles_dir=DBT_PROFILES_DIR,
    profile=DBT_PROFILE,
    target=EnvVar("DBT_TARGET").get_value(DBT_DEFAULT_TARGET),
)

dbt_resource = DbtCliResource(project_dir=dbt_project)
