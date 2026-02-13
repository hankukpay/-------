{{ config(
    indexes = [
        {'columns': ['patient_id']},
        {'columns': ['updated_at']},
    ],
    materialized='incremental',
    unique_key='patient_id',
    incremental_strategy='merge',
    full_refresh=false
) }}

with source as (

    select * from {{ source('fdw_palette_prod__public', 'patient') }}

   {% if is_incremental() %}
        {% set max_updated_at = run_query("select max(updated_at) - interval '1 day' from " ~ this).columns[0].values()[0] %}
        where "updatedAt" > '{{ max_updated_at }}'
   {% endif %}

),

renamed as (

    select
        "id" as "patient_id",
        "hospitalId" as "hospital_id",
        "name" as "patient_name",
        "regNo" as "patient_reg_no",
        "birthDate" as "patient_birth_date",
        "phone" as "_orig_patient_phone",
        "address" as "patient_address",
        "addressDetail" as "patient_address_detail",
        "zipCode" as "patient_zip_code",
        "privacyPolicyAgreedAt",
        "hospitalMarketingPolicyAgreedAt",
        "lastVisitedAt" as "patient_last_visited_at_utc",
        "insuredName",
        "gender" as "patient_gender",
        "patientKind",
        "passportNo",
        "etcInfo",
        "deletedAt" as deleted_at,
        "refuseYearEndTax",
        "oldAddress",
        "oldAddressX",
        "oldAddressY",
        "updatedAt" as updated_at,
        "email",
        "pacsPatientId",
        "checkAllergyIngredientMedicineCode",
        "spouseName",
        "spouseRegNo",
        "patientTagIds"::bigint[] as "patient_tag_ids",
        "type" as patient_type,
        "introducerPatientId"::bigint as "introducer_patient_id",
        "naverUserId"

    from source

),

final as (

    select

        *,
        regexp_replace("_orig_patient_phone", '[^0-9+]', '', 'g') as "patient_phone"

    from renamed

)

select * from final

