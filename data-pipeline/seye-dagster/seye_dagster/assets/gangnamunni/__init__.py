from dagster import load_assets_from_modules

from . import assets

gangnamunni_assets = [*load_assets_from_modules([assets]), *assets.dlt_gangnamunni_api_assets]

__all__ = [
    "gangnamunni_assets",
]
