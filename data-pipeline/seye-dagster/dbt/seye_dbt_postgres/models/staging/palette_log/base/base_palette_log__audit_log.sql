{{ config(
    indexes = [
        {'columns': ['id']},
    ],
    materialized='incremental',
    unique_key='id',
    incremental_strategy='merge',
    full_refresh=false,
) }}

with source as (

    select * from {{ source('fdw_palette_log_prod__public', 'audit_log') }}

    where "hospitalId" = '1246'
    {% if is_incremental() %}
        and "id" > (select max("id") from {{ this }})
    {% endif %}

),

renamed as (

    select
        "id",
        "hospitalId" as hospital_id,
        "performerAccountId" as performer_account_id,
        "performerMemberId" as performer_member_id,
        "performerEmail" as performer_email,
        "performerName" as performer_name,
        "resourceId" as resource_id,
        "resource",
        "action",
        "ip",
        "detail",
        "createdAt" as created_at_utc,
        "patientId" as patient_id,
        "patientName" as patient_name

    from source

)

select * from renamed

