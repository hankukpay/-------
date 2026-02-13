{# TODO created_at -> updated_at #}
{{ config(
    schema='base',
    indexes = [
        {'columns': ['payment_id']},
        {'columns': ['encounter_id']},
        {'columns': ['last_modified_at']},
    ],
    materialized='incremental',
    unique_key='payment_id',
    incremental_strategy='merge'
) }}

with

temp as(
    select
        *,
        "createdAt" as "updatedAt"
    from {{ source('fdw_palette_prod__public', 'payment') }}
),

source as (

    select * from temp

    {% if is_incremental() %}
        {% set max_at = run_query("select max(last_modified_at) - interval '1 hour' from " ~ this).columns[0].values()[0] %}
        where "updatedAt" > '{{ max_at }}' or "deletedAt" > '{{ max_at }}'
    {% endif %}

),

renamed as (
    select
        "id" as payment_id,
        "hospitalId" as hospital_id,
        "patientId" as patient_id,
        "encounterId" as encounter_id,

        "nhisCharge"
            + "copayment"
            + "copayment100"
            + coalesce("copaymentDiscountNonCovered", "copaymentNonCovered")
            + "carInsuranceCharge" as charge_after_discount,

        "nhisCharge"
            + "carInsuranceCharge" as insurance_claim,

        "copayment"
            + "copayment100"
            + coalesce("copaymentDiscountNonCovered", "copaymentNonCovered") as patient_copay,

        "createdAt" as created_at,
        "updatedAt" as updated_at,
        "deletedAt" as deleted_at,
        greatest("updatedAt", "deletedAt") as last_modified_at
    from source
)

select * from renamed
