from pathlib import Path

# DBT related path configuration
DBT_PROJECT_DIR = Path(__file__).absolute().parent.parent / "dbt" / "seye_dbt_postgres"
DBT_MANIFEST_PATH = DBT_PROJECT_DIR / "target" / "manifest.json"
DBT_PROFILES_DIR = Path(__file__).absolute().parent.parent / "dbt" / "profiles"
DBT_PROFILE = "seye_dbt_postgres"
DBT_DEFAULT_TARGET = "dev"
