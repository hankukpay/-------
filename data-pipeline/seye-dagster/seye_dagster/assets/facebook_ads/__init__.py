from dagster import load_assets_from_modules

from . import assets

facebook_ads_assets = [*load_assets_from_modules([assets]),
                       *assets.dlt_facebook_api_assets]

__all__ = [
    "facebook_ads_assets",
]
