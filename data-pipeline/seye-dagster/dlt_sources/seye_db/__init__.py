from dlt.extract import DltSource
from dlt.sources.sql_database import sql_database
from typing import cast

from seye_dagster.resources import postgres_resource

TARGET_DBT_TABLES = [
    "tm_booking_stats",
    "seye_orders",
    "seye_prepayments",
    "base_palette__plan",
    "seye_patient_time_log",
    "seye_patients",
    "seye_encounters",
    "int_palette__notion_customers",
    "stg_gangnamunni__consultations",
    "base_seye_public__appointments",
]

dlt_seye_dbt_sources = cast(DltSource, sql_database(
    credentials=postgres_resource.get_engine(),
    schema="dbt",
    table_names=TARGET_DBT_TABLES,
))
