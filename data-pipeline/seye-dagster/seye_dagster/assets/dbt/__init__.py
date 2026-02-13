from dagster import load_assets_from_modules

from . import assets

dbt_assets = [*load_assets_from_modules([assets]), *assets.dbt_source_assets]

__all__ = [
    "dbt_assets",
]
