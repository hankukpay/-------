from dagster import load_assets_from_modules
from . import assets

notion_assets = [*load_assets_from_modules([assets]), *assets.dlt_notion_api_assets]

__all__ = [
    "notion_assets",
]
