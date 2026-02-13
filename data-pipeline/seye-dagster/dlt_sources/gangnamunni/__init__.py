import dlt
import json
import pendulum
from dagster import get_dagster_logger
from dlt.sources.helpers import requests as dlt_requests
from typing import Iterator, Dict, Any, Optional

logger = get_dagster_logger()


@dlt.resource(
    primary_key="consultation__id",
    write_disposition="merge",
    max_table_nesting=1,
)
def consultations_resource(
        auth_token: str,
        start_date: pendulum.DateTime,
        end_date: pendulum.DateTime,
        page_size: int = 10,  # Fetch more items per page if allowed by API
) -> Iterator[Dict[str, Any]]:
    """
    Fetches consultation data from the GangnamUnni Partner API for a given date range,
    handling pagination.

    Args:
        auth_token: The configured auth token.
        start_date: The start of the time window (inclusive) for createTime.
        end_date: The end of the time window (exclusive) for createTime.
        page_size: Number of records to fetch per API call.

    Yields:
        Dictionaries representing individual consultation records within the date range.
    """
    # Use the correct API endpoint
    base_url = "https://partner.gnsister.com/partner/v2/consultations"
    start_offset = 0
    draw_counter = 1  # Counter for the 'draw' parameter

    logger.info(f"Fetching GangnamUnni consultations from {start_date.isoformat()} to {end_date.isoformat()}")

    headers = {
        'accept': 'application/json, text/plain, */*',
        'accept-language': 'ko-KR',
        'authorization': auth_token,
        'cache-control': 'no-cache',
        'origin': 'https://partner.gangnamunni.com',
        'pragma': 'no-cache',
        'priority': 'u=1, i',
        'referer': 'https://partner.gangnamunni.com/',
        'sec-ch-ua': '"Chromium";v="134", "Not:A-Brand";v="24", "Google Chrome";v="134"',
        'sec-ch-ua-mobile': '?0',
        'sec-ch-ua-platform': '"macOS"',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'cross-site',  # Corrected from curl example
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
        # Cookies might be handled automatically by requests if passed in the session,
        # but explicitly adding Authorization header is safer.
    }

    while True:
        params = {
            "start": start_offset,
            "length": page_size,
            "draw": draw_counter,
            "sort": "id",  # Sorting by id descending usually correlates with createTime descending
            "asc": 0,
        }

        try:
            logger.debug(f"Requesting consultations: start={start_offset}, length={page_size}")
            # Use the headers defined above
            response = dlt_requests.get(base_url, headers=headers, params=params, timeout=60)
            response.raise_for_status()  # Raise HTTPError for bad responses (4xx or 5xx)
            data = response.json()

            # Check the API's success indicator if available (adjust based on actual response)
            # Assuming 'succeeded' key exists based on the example response structure
            if not data.get("succeeded", True):  # Default to True if key missing, adjust if needed
                reason = data.get("reason", "Unknown API reason")
                logger.error(f"API call indicated failure: {reason}. Response: {data}")
                break  # Stop processing if the API indicates failure

            consultations_page = data.get("data", [])
            if not consultations_page:
                logger.info("No more consultations found in the response.")
                break  # No more data on this page or subsequent pages

            logger.info(f"Received {len(consultations_page)} consultations on page (start={start_offset}).")

            earliest_record_time_on_page: Optional[pendulum.DateTime] = None
            records_in_range_on_page = 0

            for item in consultations_page:
                # The actual consultation data seems nested under the 'consultation' key
                consultation_data = item.get("consultation")
                if not consultation_data:
                    logger.warning(f"Skipping item with missing 'consultation' key: {item}")
                    continue

                create_time_ms = consultation_data.get("createTime")
                if create_time_ms is None:
                    logger.warning(
                        f"Skipping consultation with missing 'createTime': {consultation_data.get('id', 'N/A')}")
                    continue

                try:
                    # Convert milliseconds timestamp to timezone-aware datetime (assuming UTC)
                    # Adjust timezone if the source timestamp is known to be different
                    record_time = pendulum.from_timestamp(create_time_ms / 1000, tz='UTC')
                except Exception as e:
                    logger.warning(
                        f"Could not parse createTime {create_time_ms} for consultation {consultation_data.get('id', 'N/A')}: {e}")
                    continue

                # Update earliest time seen on this page
                if earliest_record_time_on_page is None or record_time < earliest_record_time_on_page:
                    earliest_record_time_on_page = record_time

                # Check if the record is within the desired partition window [start_date, end_date)
                if start_date <= record_time < end_date:
                    item['_fetched_at'] = pendulum.now('utc').isoformat()
                    del item['consultation']['hospitalInfo']
                    del item['consultation']['amplitudeTreatmentInfo']
                    yield item
                    records_in_range_on_page += 1
                elif record_time < start_date:
                    # Since data is sorted descending by ID (proxy for time), if we encounter a record
                    # older than the start_date, we can likely stop processing this page and subsequent pages.
                    logger.info(
                        f"Record time {record_time.isoformat()} is older than start_date {start_date.isoformat()}. Stopping pagination for this partition.")
                    earliest_record_time_on_page = record_time  # Ensure the outer loop breaks
                    break  # Stop processing this page

            logger.info(f"Yielded {records_in_range_on_page} records from this page within the date range.")

            # Check if we should stop fetching based on the earliest record found on the page
            if earliest_record_time_on_page is not None and earliest_record_time_on_page < start_date:
                break  # Stop the outer while loop

            # Prepare for the next page
            start_offset += page_size
            draw_counter += 1

            import time
            time.sleep(1)

        except dlt_requests.RequestException as e:
            logger.error(f"Network error fetching consultations: {e}", exc_info=True)
            # Depending on the error, you might want to retry or break
            # dlt's requests helper might handle some retries automatically
            break  # Stop on network error for now
        except json.JSONDecodeError as e:
            logger.error(f"Failed to decode JSON response: {e}. Response text: {response.text}", exc_info=True)
            break  # Stop on JSON decode error
        except Exception as e:
            logger.error(f"An unexpected error occurred during pagination: {e}", exc_info=True)
            break  # Stop on other errors

    logger.info(f"Finished fetching GangnamUnni consultations for the period.")


@dlt.source(name="gangnamunni")
def gangnamunni_source(
        auth_token: str = None,
        start_date: pendulum.DateTime = None,
        end_date: pendulum.DateTime = None,
):
    logger.info(f"auth_token: {auth_token}, start_date: {start_date}, end_date: {end_date}")
    return consultations_resource(auth_token, start_date, end_date)
