{{ config(
    indexes = [
        {'columns': ['patient_location_info_id']},
        {'columns': ['resource_id', 'status_changed_at_utc']},
    ],
    materialized='incremental',
    unique_key='patient_location_info_id',
    incremental_strategy='merge',
    full_refresh=false,
) }}

with

base_audit_log as (
    select * from {{ ref('base_palette_log__audit_log') }}
),

flattend as (
    select

        *,
        detail -> 'entity' ->> 'stateId' as state_id,
        detail -> 'entity' ->> 'stateName' as state_name,
        detail -> 'entity' ->> 'waitingListId' as waiting_list_id,
        detail -> 'entity' ->> 'waitingListName' as waiting_list_name

    from base_audit_log
    where resource = 'PATIENT_LOCATION_INFO'
    {% if is_incremental() %}
        and "id" > (select max("patient_location_info_id") from {{ this }})
    {% endif %}
),

final as (
    select

        id as patient_location_info_id,
        hospital_id,
        resource_id,
        patient_id,
        patient_name,
        resource,
        action,
        coalesce(waiting_list_id::bigint, 0) as waiting_list_id,
        waiting_list_name,
        coalesce(state_id::bigint, 0) as state_id,
        state_name,
        created_at_utc as status_changed_at_utc,
        performer_account_id,
        performer_member_id,
        performer_email,
        performer_name,
        ip,
        detail

    from flattend
)

select * from final
