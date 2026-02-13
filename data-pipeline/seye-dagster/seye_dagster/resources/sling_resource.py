from dagster import EnvVar
from dagster_sling import SlingResource, SlingConnectionResource

# noinspection PyArgumentList
source_connection = SlingConnectionResource(
    name="SEYE_POSTGRES",
    type="postgres",
    host=EnvVar("DBT_PROD_HOST").get_value(),
    user=EnvVar("DBT_PROD_USER").get_value(),
    password=EnvVar("DBT_ENV_SECRET_PROD_PASSWORD").get_value(),
    database=EnvVar("DBT_PROD_DBNAME").get_value(),
    port=EnvVar("DBT_PROD_PORT").get_value("5432"),
)

# noinspection PyArgumentList
target_connection = SlingConnectionResource(
    name="SEYE_PUBLIC_ACCESSIBLE_MYSQL",
    type="mysql",
    host=EnvVar("SLING_TARGET_DB_HOST").get_value(),
    user=EnvVar("SLING_TARGET_DB_USER").get_value(),
    password=EnvVar("SLING_TARGET_DB_PASSWORD").get_value(),
    database=EnvVar("SLING_TARGET_DB_NAME").get_value(),
    port=EnvVar("SLING_TARGET_DB_PORT").get_value(),
)

sling_resource = SlingResource(
    connections=[source_connection, target_connection]
)
