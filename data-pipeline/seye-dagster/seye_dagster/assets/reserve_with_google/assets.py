import json
import os
import tempfile
from typing import Any, Optional

import dagster as dg
import pandas as pd
import pendulum
import phonenumbers
from dagster_ssh import SSHResource
from phonenumbers import NumberParseException, PhoneNumberFormat
from seye_dagster.resources import PostgresResource


def _format_phone_number_to_e164(phone_value: Any) -> Optional[str]:
    """Normalize a Korean phone number into its E.164 representation."""
    if pd.isna(phone_value):
        return None

    phone_str = str(phone_value).strip()
    if not phone_str:
        return None

    if phone_str.lower() in {"nan", "none", "null"}:
        return None

    try:
        parsed_number = phonenumbers.parse(phone_str, "KR")
    except NumberParseException:
        return None

    if not phonenumbers.is_valid_number(parsed_number):
        return None

    return phonenumbers.format_number(parsed_number, PhoneNumberFormat.E164)


def _upload_feed_to_google(
        context: dg.AssetExecutionContext,
        ssh_resources: list[SSHResource],
        data_file_contents: dict,
        file_prefix: str,
        fileset_name: str,
) -> None:
    ts = pendulum.now("UTC").int_timestamp
    data_filename = f"{file_prefix}_{ts}_1.json"
    descriptor_filename = f"{file_prefix}_{ts}.filesetdesc.json"

    filesetdesc = {
        "generation_timestamp": ts,
        "name": fileset_name,
        "data_file": [data_filename],
    }
    context.add_output_metadata({
        "filesetdesc": filesetdesc,
        "data_file_contents": data_file_contents,
    })

    with tempfile.TemporaryDirectory() as tmpdir:
        local_descriptor_path = os.path.join(tmpdir, descriptor_filename)
        with open(local_descriptor_path, "w", encoding="utf-8") as f:
            json.dump(filesetdesc, f, ensure_ascii=False, indent=4)

        local_data_path = os.path.join(tmpdir, data_filename)
        with open(local_data_path, "w", encoding="utf-8") as f:
            json.dump(data_file_contents, f, ensure_ascii=False, indent=4)

        for ssh_resource in ssh_resources:
            ssh_resource.sftp_put(remote_filepath=f"/{descriptor_filename}",
                                  local_filepath=local_descriptor_path)
            context.log.info(f"Uploaded {descriptor_filename} to Google Generic Feed SFTP({ssh_resource.username})")

            ssh_resource.sftp_put(remote_filepath=f"/{data_filename}", local_filepath=local_data_path)
            context.log.info(f"Uploaded {data_filename} to Google Generic Feed SFTP({ssh_resource.username})")


def _get_merchant_entity_feed_data(postgres_resource: PostgresResource) -> dict:
    engine = postgres_resource.get_engine()
    df_merchants = pd.read_sql_table("stg_palette__merchants", engine, 'dbt')
    # Exclude merchants with palette_hospital_id = 1 or 21 (팔레트 체험 의원)
    if "hospital_id" in df_merchants.columns:
        df_merchants = df_merchants[~df_merchants["hospital_id"].isin([1, 21])]

    entities = []
    for _, merchant in df_merchants.iterrows():
        telephone = _format_phone_number_to_e164(merchant.get("tel_no"))
        entity = {
            "entity_id": f"medipass-merchant-{merchant['hospital_id']}",
            "name": merchant["google_name"],
            "telephone": telephone,
            "url": merchant["homepage"],
            "location": {
                "latitude": float(merchant["latitude"]),
                "longitude": float(merchant["longitude"]),
                "unstructured_address": merchant["address_ko"],
            }
        }
        entities.append(entity)
    return {"data": entities}


def _get_merchant_action_feed_data(postgres_resource: PostgresResource) -> dict:
    engine = postgres_resource.get_engine()
    df_merchants = pd.read_sql_table("stg_palette__merchants", engine, 'dbt')
    # Exclude merchants with palette_hospital_id = 1 or 21 (팔레트 체험 의원)
    if "hospital_id" in df_merchants.columns:
        df_merchants = df_merchants[~df_merchants["hospital_id"].isin([1, 21])]

    entities = []
    for _, merchant in df_merchants.iterrows():
        entity = {
            "entity_id": f"medipass-merchant-{merchant['hospital_id']}",
            "link_id": f"medipass-merchant-booking-link-{merchant['hospital_id']}",
            "url": f"https://booking.medipass.me/google/{merchant['hospital_id']}",
            "actions": [
                {
                    "appointment_info": {}
                }
            ]
        }
        entities.append(entity)
    return {"data": entities}


def _get_merchant_service_feed_data(postgres_resource: PostgresResource) -> dict:
    engine = postgres_resource.get_engine()
    df_services = pd.read_sql_table("stg_palette__service_feed", engine, 'dbt')
    # Exclude services for merchants with palette_hospital_id = 1 or 21 (팔레트 체험 의원)
    try:
        df_merchants = pd.read_sql_table("stg_palette__merchants", engine)[["id", "hospital_id"]]
        df_merchants = df_merchants[~df_merchants["hospital_id"].isin([1, 21])]
        allowed_merchant_ids = set(df_merchants["hospital_id"].tolist())
        if "hospital_id" in df_services.columns:
            df_services = df_services[df_services["hospital_id"].isin(allowed_merchant_ids)]
    except Exception:
        # If merchants table/columns are unavailable, proceed without filtering
        pass

    entities = []
    for _, service in df_services.iterrows():
        entity = {
            "merchant_id": f"medipass-merchant-{service['hospital_id']}",
            "service_id": f"medipass-service-{service['service_id']}",
            "localized_service_name": {
                "value": service["service_name"]['ko'],
                "localized_value": [
                    {"locale": k, "value": v} for k, v in service["service_name"].items() if v is not None
                ]
            },
            "localized_service_category": {
                "value": service["service_category"]['ko'],
                "localized_value": [
                    {"locale": k, "value": v} for k, v in service["service_category"].items() if v is not None
                ]
            },
            "localized_service_description": {
                "value": service["service_description"]['ko'] if service["service_description"]['ko'] != "" else
                service["service_name"]['ko'],
                "localized_value": [
                    {"locale": k, "value": v if v != "" else service["service_name"][k]} for k, v in
                    service["service_description"].items() if v is not None]
            },
            "service_price": {
                "price_interpretation": "INTERPRETATION_NOT_DISPLAYED",
            },
            "action_link": [],
            "service_duration": {
                "duration_interpretation": "INTERPRETATION_NOT_DISPLAYED",
            },
            "ranking_hint": {
                "score": service["rank"],
            },
        }
        entities.append(entity)
    return {"data": entities}


@dg.asset(
    name="merchants_entity_feed",
    group_name="reserve_with_google",
    compute_kind="postgres",
    deps=['stg_palette__merchants', 'stg_palette__service_feed'],
)
def merchant_entity_feed(
        context: dg.AssetExecutionContext,
        postgres_reserve_with_google: PostgresResource,
        ssh_google_generic_feed_sandbox: SSHResource,
        ssh_google_generic_feed_production: SSHResource,
) -> None:
    data_file_contents = _get_merchant_entity_feed_data(postgres_reserve_with_google)
    _upload_feed_to_google(
        context=context,
        ssh_resources=[ssh_google_generic_feed_sandbox, ssh_google_generic_feed_production],
        data_file_contents=data_file_contents,
        file_prefix="reservewithgoogle_entity",
        fileset_name="reservewithgoogle.entity",
    )


@dg.asset(
    name="merchants_action_feed",
    group_name="reserve_with_google",
    compute_kind="postgres",
    deps=[merchant_entity_feed],
)
def merchant_action_feed(
        context: dg.AssetExecutionContext,
        postgres_reserve_with_google: PostgresResource,
        ssh_google_generic_feed_sandbox: SSHResource,
        ssh_google_generic_feed_production: SSHResource,
) -> None:
    data_file_contents = _get_merchant_action_feed_data(postgres_reserve_with_google)
    _upload_feed_to_google(
        context=context,
        ssh_resources=[ssh_google_generic_feed_sandbox, ssh_google_generic_feed_production],
        data_file_contents=data_file_contents,
        file_prefix="reservewithgoogle_actionv2",
        fileset_name="reservewithgoogle.action.v2",
    )


@dg.asset(
    name="merchants_service_feed",
    group_name="reserve_with_google",
    compute_kind="postgres",
    deps=[merchant_entity_feed]
)
def merchant_service_feed(
        context: dg.AssetExecutionContext,
        postgres_reserve_with_google: PostgresResource,
        ssh_google_generic_feed_sandbox: SSHResource,
        ssh_google_generic_feed_production: SSHResource,
) -> None:
    data_file_contents = _get_merchant_service_feed_data(postgres_reserve_with_google)
    _upload_feed_to_google(
        context=context,
        ssh_resources=[ssh_google_generic_feed_sandbox, ssh_google_generic_feed_production],
        data_file_contents=data_file_contents,
        file_prefix="glam_servicev0",
        fileset_name="glam.service.v0",
    )
