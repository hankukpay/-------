import hashlib
import hmac
import json
import os
import requests
import time
from dagster import (
    ConfigurableResource,
    EnvVar,
    Failure,
    InitResourceContext,
    get_dagster_logger,
)
from pathlib import Path
from typing import Dict, Optional, Tuple

# Default cache directory setup (prioritize DAGSTER_HOME if set)
DEFAULT_CACHE_DIR = Path(os.environ.get("DAGSTER_HOME", Path.home() / ".dagster" / "cache")) / "gangnamunni"
DEFAULT_CACHE_FILE = DEFAULT_CACHE_DIR / "cookies.json"

logger = get_dagster_logger()


class GangnamUnniPartnerResource(ConfigurableResource):
    """
    A Dagster resource to interact with the GangnamUnni Partner API,
    specifically for logging in and retrieving authentication cookies.
    Implements file-based caching to reuse cookies across runs until they expire.
    """
    login_id: str = EnvVar("GANGNAMUNNI_PARTNER_LOGIN_ID")
    login_pw: str = EnvVar("GANGNAMUNNI_PARTNER_LOGIN_PW")
    api_base_url: str = "https://partner.gangnamunni.com"
    hmac_secret: str = "gangnamunni_prod_secret_key_2025"

    # --- Caching Configuration ---
    cache_file_path: str = str(DEFAULT_CACHE_FILE)
    cache_duration_minutes: int = 60 * 12

    # --- Internal State (for in-run caching) ---
    _cookies: Optional[Dict[str, str]] = None
    _cookies_fetched_at: Optional[float] = None  # Unix timestamp

    def setup_for_execution(self, context: InitResourceContext) -> None:
        """Ensure the cache directory exists when the resource is initialized for a run."""
        cache_dir = Path(self.cache_file_path).parent
        if not cache_dir.exists():
            logger.info(f"Creating GangnamUnni cache directory: {cache_dir}")
            try:
                cache_dir.mkdir(parents=True, exist_ok=True)
            except OSError as e:
                logger.error(f"Failed to create cache directory {cache_dir}: {e}")
                # Depending on requirements, you might want to raise an error here

    def _generate_hmac_signature(self, method: str, path: str, payload_str: str, timestamp: str) -> str:
        """Generates the HMAC-SHA256 signature required for API requests."""
        message = f"{method.upper()}{path}{payload_str}{timestamp}"
        signature = hmac.new(
            self.hmac_secret.encode('utf-8'),
            message.encode('utf-8'),
            hashlib.sha256
        ).hexdigest()
        return signature

    def _load_cached_cookies(self) -> Optional[Tuple[Dict[str, str], float]]:
        """Loads cached cookies and their fetch timestamp from the cache file."""
        cache_path = Path(self.cache_file_path)
        if not cache_path.exists():
            logger.debug(f"GangnamUnni cookie cache file not found at {cache_path}.")
            return None

        try:
            with open(cache_path, 'r', encoding='utf-8') as f:
                data = json.load(f)
            cookies = data.get("cookies")
            fetched_at = data.get("fetched_at")
            if cookies and isinstance(fetched_at, (int, float)):
                logger.info(f"Loaded GangnamUnni cookies from cache file: {cache_path}")
                return cookies, float(fetched_at)
            else:
                logger.warning(f"GangnamUnni cookie cache file {cache_path} is invalid or incomplete. Ignoring.")
                self._clear_cache_file()  # Clear invalid cache
                return None
        except (json.JSONDecodeError, IOError, ValueError) as e:
            logger.error(f"Failed to load or parse GangnamUnni cookie cache from {cache_path}: {e}")
            self._clear_cache_file()  # Clear corrupted cache
            return None

    def _save_cached_cookies(self, cookies: Dict[str, str], fetched_at: float):
        """Saves the cookies and fetch timestamp to the cache file."""
        cache_path = Path(self.cache_file_path)
        data = {"cookies": cookies, "fetched_at": fetched_at}
        try:
            # Ensure directory exists just in case setup_for_execution failed or wasn't called
            cache_path.parent.mkdir(parents=True, exist_ok=True)
            with open(cache_path, 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=2)  # Use indent for readability
            logger.info(f"Saved GangnamUnni cookies to cache file: {cache_path}")
        except IOError as e:
            logger.error(f"Failed to save GangnamUnni cookie cache to {cache_path}: {e}")
        except Exception as e:  # Catch unexpected errors during save
            logger.error(f"An unexpected error occurred while saving cache to {cache_path}: {e}")

    def _clear_cache_file(self):
        """Removes the cache file, e.g., if it's corrupted."""
        cache_path = Path(self.cache_file_path)
        try:
            if cache_path.exists():
                cache_path.unlink()
                logger.info(f"Removed potentially invalid cache file: {cache_path}")
        except OSError as e:
            logger.error(f"Failed to remove cache file {cache_path}: {e}")

    def _is_cache_valid(self, fetched_at: float) -> bool:
        """Checks if the cache timestamp is within the configured valid duration."""
        now = time.time()
        expiry_time = fetched_at + (self.cache_duration_minutes * 60)
        is_valid = now < expiry_time
        if is_valid:
            logger.debug(
                f"GangnamUnni cookie cache is valid (fetched at {time.ctime(fetched_at)}, expires around {time.ctime(expiry_time)}).")
        else:
            logger.info(
                f"GangnamUnni cookie cache expired (fetched at {time.ctime(fetched_at)}, expiry was around {time.ctime(expiry_time)}).")
        return is_valid

    def get_cookies(self) -> Dict[str, str]:
        """
        Logs into the GangnamUnni Partner API and returns the authentication cookies.
        Uses file-based caching: returns cached cookies if valid, otherwise performs
        a new login and updates the cache.

        Returns:
            A dictionary containing the cookie names and values.

        Raises:
            Failure: If the login request fails or returns an unsuccessful status after
                     attempting to refresh expired/missing cache.
        """
        # 1. Check in-memory cache (valid for the current run)
        if self._cookies and self._cookies_fetched_at and self._is_cache_valid(self._cookies_fetched_at):
            logger.debug("Using in-memory cached GangnamUnni cookies for this run.")
            return self._cookies

        # 2. Check file cache
        cached_data = self._load_cached_cookies()
        if cached_data:
            cached_cookies, cached_fetched_at = cached_data
            if self._is_cache_valid(cached_fetched_at):
                # Valid file cache found, update in-memory cache and return
                self._cookies = cached_cookies
                self._cookies_fetched_at = cached_fetched_at
                logger.info("Using file-cached GangnamUnni cookies.")
                return self._cookies
            else:
                logger.info("File cache found but expired. Will attempt to refresh.")
        else:
            logger.info("No valid file cache found. Will attempt to login.")

        # 3. Perform API login (if cache is missing or expired)
        logger.info("Fetching new GangnamUnni cookies via API login...")
        login_url = f"{self.api_base_url}/api/login"
        current_timestamp_ms = str(int(time.time() * 1000))
        payload = {
            "deviceType": "BROWSER",
            "loginId": self.login_id,
            "loginPw": self.login_pw,
            # Mimicking the User-Agent from the curl command
            "deviceModel": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36"
        }
        # Ensure compact JSON format without spaces for signature generation
        payload_str = json.dumps(payload, separators=(',', ':'))

        signature = self._generate_hmac_signature(
            method="POST",
            path="/api/login",
            payload_str=payload_str,
            timestamp=current_timestamp_ms
        )

        headers = {
            'accept': 'application/json, text/plain, */*',
            'accept-language': 'en-US,en;q=0.9,ko-KR;q=0.8,ko;q=0.7',
            'cache-control': 'no-cache',
            'content-type': 'application/json',
            'origin': self.api_base_url,
            'pragma': 'no-cache',
            'referer': f"{self.api_base_url}/login",
            'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Google Chrome";v="134"',
            'sec-ch-ua-mobile': '?0',
            'sec-ch-ua-platform': '"macOS"',
            'sec-fetch-dest': 'empty',
            'sec-fetch-mode': 'cors',
            'sec-fetch-site': 'same-origin',
            'user-agent': payload["deviceModel"],  # Match deviceModel
            'x-hmac-signature': signature,
            'x-timestamp': current_timestamp_ms,
        }

        try:
            response = requests.post(
                login_url,
                headers=headers,
                data=payload_str,  # Send the compact JSON string
                timeout=30  # Add a timeout
            )
            response.raise_for_status()  # Raise HTTPError for bad responses (4xx or 5xx)

            response_data = response.json()
            if not response_data.get("success"):
                reason = response_data.get("reason", "Unknown reason")
                logger.error(f"GangnamUnni Partner login failed: {reason}. Response: {response_data}")
                raise Failure(
                    description=f"GangnamUnni Partner login failed: {reason}",
                    metadata={"response_body": response_data}
                )

            # Extract cookies from the response headers
            new_cookies = {cookie.name: cookie.value for cookie in response.cookies}
            if not new_cookies or "Authorization" not in new_cookies:
                logger.error("GangnamUnni Partner login succeeded but no 'Authorization' cookie received.")
                raise Failure(
                    description="GangnamUnni Partner login succeeded but no 'Authorization' cookie received.",
                    metadata={"received_cookies": list(new_cookies.keys())}
                )

            # Successfully logged in, update caches
            new_fetched_at = time.time()
            self._save_cached_cookies(new_cookies, new_fetched_at)
            self._cookies = new_cookies
            self._cookies_fetched_at = new_fetched_at
            logger.info("Successfully fetched and cached new GangnamUnni cookies.")
            return new_cookies

        except requests.exceptions.RequestException as e:
            logger.error(f"Network error during GangnamUnni Partner login: {e}", exc_info=True)
            raise Failure(
                description=f"Network error during GangnamUnni Partner login: {e}",
                metadata={"url": login_url, "error_type": type(e).__name__}
            )
        except json.JSONDecodeError as e:
            logger.error(
                f"Failed to decode JSON response from GangnamUnni Partner login: {e}. Response text: {response.text}",
                exc_info=True)
            raise Failure(
                description=f"Failed to decode JSON response from GangnamUnni Partner login: {e}",
                metadata={"url": login_url, "response_text": response.text}
            )
        except Exception as e:  # Catch any other unexpected errors during login
            logger.error(f"An unexpected error occurred during GangnamUnni login process: {e}", exc_info=True)
            raise Failure(
                description=f"An unexpected error occurred during GangnamUnni login: {e}",
                metadata={"error_type": type(e).__name__}
            )


# Define the resource instance using the class.
# Configuration can be overridden in Definitions if needed.
# e.g., Definitions(resources={"gangnamunni_partner": GangnamUnniPartnerResource(cache_duration_minutes=360)})
gangnamunni_partner_resource = GangnamUnniPartnerResource()
