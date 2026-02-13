from dagster import load_assets_from_modules
from . import assets

reserve_with_google_assets = load_assets_from_modules([assets])

__all__ = [
    "reserve_with_google_assets"
]