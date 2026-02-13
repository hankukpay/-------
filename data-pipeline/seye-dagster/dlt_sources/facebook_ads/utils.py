from typing import Any, Dict

import dlt
from dlt.common.configuration.inject import with_config
from dlt.sources.helpers import requests


@with_config(sections=("sources", "facebook_ads"))
def debug_access_token(
        access_token: str = dlt.secrets.value,
        client_id: str = dlt.secrets.value,
        client_secret: str = dlt.secrets.value,
) -> Dict[str, Any]:
    """Debug Facebook access token and return token information.
    
    Args:
        access_token: Facebook access token to debug
        client_id: Facebook app client ID
        client_secret: Facebook app client secret
        
    Returns:
        Dictionary containing token debug information
        
    Raises:
        ValueError: If token debugging fails
    """
    debug_url = (
        "https://graph.facebook.com/debug_token"
        f"?input_token={access_token}"
        f"&access_token={client_id}|{client_secret}"
    )
    
    try:
        response = requests.get(debug_url, timeout=30)
        response.raise_for_status()
        data = response.json()
        
        if "error" in data:
            raise ValueError(f"Error debugging token: {data['error']}")
            
        if "data" not in data:
            raise ValueError("Invalid response format from Facebook API")
            
        return data["data"]
        
    except requests.RequestException as e:
        raise ValueError(f"Failed to debug token: {str(e)}")


@with_config(sections=("sources", "facebook_ads"))
def get_long_lived_token(
        access_token: str = dlt.secrets.value,
        client_id: str = dlt.secrets.value,
        client_secret: str = dlt.secrets.value,
) -> str:
    """Gets the long lived access token (60 days) from `access_token`. If arguments are not provides, `dlt` will inject them from configuration"""
    exchange_url = f"https://graph.facebook.com/v13.0/oauth/access_token?grant_type=fb_exchange_token&client_id={client_id}&client_secret={client_secret}&fb_exchange_token={access_token}"
    response = requests.get(exchange_url)
    data: Dict[str, str] = response.json()

    if "error" in data:
        raise Exception(f"Error refreshing token: {data['error']}")

    return data["access_token"]
