import streamlit as st
import base64
import json

def decode_jwt_payload(jwt_string: str) -> dict | None:
    """
    Decodes the payload of a JWT without verifying the signature.

    Args:
        jwt_string: The JWT string to decode.

    Returns:
        A dictionary representing the JWT payload, or None if decoding fails.
    """
    try:
        # JWT is typically Base64 URL encoded, split by '.'
        parts = jwt_string.split('.')
        if len(parts) != 3:
            st.warning("Invalid JWT format received.")
            return None # Not a valid JWT format

        payload_encoded = parts[1]
        # Add padding if necessary for base64 decoding
        payload_encoded += '=' * (-len(payload_encoded) % 4)

        # Decode from Base64 URL encoding
        payload_bytes = base64.urlsafe_b64decode(payload_encoded)
        payload_json = json.loads(payload_bytes.decode('utf-8'))
        return payload_json
    except json.JSONDecodeError as e:
        # Log the error for debugging but show a user-friendly message
        st.error(f"Error decoding JWT JSON payload: {e}")
        return None
    except Exception as e:
        # Catch other potential errors during decoding
        st.error(f"An unexpected error occurred while decoding JWT payload: {e}")
        return None
