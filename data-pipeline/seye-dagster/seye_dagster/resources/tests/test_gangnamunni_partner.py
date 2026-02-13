import os
import pytest
import time
from dagster import Failure

from seye_dagster.resources import GangnamUnniPartnerResource


# --- Test Configuration ---
# Real API endpoint will be used by the resource by default
# Real credentials will be fetched from environment variables by the resource

# --- Test Cases ---

@pytest.mark.integration
def test_real_get_cookies_success():
    """
    Tests successful login and cookie retrieval against the actual API.
    Requires GANGNAMUNNI_PARTNER_LOGIN_ID and GANGNAMUNNI_PARTNER_LOGIN_PW env vars.
    """
    # Check if credentials are set in the environment, skip if not
    login_id = os.getenv("GANGNAMUNNI_PARTNER_LOGIN_ID")
    login_pw = os.getenv("GANGNAMUNNI_PARTNER_LOGIN_PW")

    if not login_id or not login_pw:
        pytest.skip("Skipping integration test - GANGNAMUNNI_PARTNER credentials not set in environment.")

    # Instantiate the resource - it will use EnvVars for credentials and defaults for URL/secret
    resource = GangnamUnniPartnerResource(
        login_id=login_id,
        login_pw=login_pw,
    )

    try:
        # Call the method to perform the actual login
        start_time = time.time()
        actual_cookies = resource.get_cookies()
        end_time = time.time()
        print(f"\nAPI Login Request took: {end_time - start_time:.2f} seconds")

        # Assertions for a successful real login
        assert isinstance(actual_cookies, dict)
        assert len(actual_cookies) > 0, "No cookies were returned."
        print(f"Received cookies: {list(actual_cookies.items())}")

        # Check for essential cookies (names might vary slightly, adjust as needed)
        assert "Authorization" in actual_cookies, "Authorization cookie is missing."
        assert "hospitalId" in actual_cookies, "hospitalId cookie is missing."
        assert "partnerUuid" in actual_cookies, "partnerUuid cookie is missing."
        assert "language" in actual_cookies, "language cookie is missing."

        # Optionally, print some cookie values (avoid printing sensitive ones like Authorization)
        print(f"Hospital ID: {actual_cookies.get('hospitalId')}")
        print(f"Language: {actual_cookies.get('language')}")

    except Failure as e:
        pytest.fail(f"GangnamUnni Partner login failed with Failure exception: {e.message}\nMetadata: {e.metadata}")
    except Exception as e:
        pytest.fail(f"An unexpected error occurred during the integration test: {e}")
