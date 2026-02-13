from dagster import load_assets_from_modules

from . import assets

sling_assets = load_assets_from_modules([assets])

__all__ = ["sling_assets"]
