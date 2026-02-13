{{ config(
    schema='mart',
    indexes = [
        {'columns': ['payment_id']},
        {'columns': ['encounter_id']},
        {'columns': ['patient_id']},
        {'columns': ['last_modified_at']},
    ],
    materialized='incremental',
    unique_key='payment_id',
    incremental_strategy='merge'
) }}

with

payments as not materialized (
    select * from {{ ref('v2_stg_palette__payments') }}
    {% if is_incremental() %}
        where "last_modified_at" > (select max(last_modified_at) - interval '1 hour' from {{ this }})
    {% endif %}
),

final as (
    select
        t1.payment_id,
        t1.hospital_id,
        t1.patient_id,
        t1.encounter_id,

        t1.total_charge,
        t1.insurer_charge,
        t1.subsidy_charge,
        t1.patient_charge,

        t1.patient_payment_amount,
        t1.patient_discount_amount,
        t1.patient_prepayment_deduction,
        t1.patient_balance,

        t1.net_revenue,
        t1.collected_amount,

        t1.last_modified_at,
        t1.deleted_at
    from payments t1
)

select * from final