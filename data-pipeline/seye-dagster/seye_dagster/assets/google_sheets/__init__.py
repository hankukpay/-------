from dagster import load_assets_from_modules

from . import assets_crmmarketing_metrics, assets_crmmarketing_hospital_leads, assets_palette_interview_submissions

google_sheets_assets = load_assets_from_modules([
    assets_crmmarketing_metrics,
    assets_crmmarketing_hospital_leads,
    assets_palette_interview_submissions,
])

__all__ = ["google_sheets_assets"]
