{% set max_at = get_watermark_value() %}
{% set min_ts = "timestamp '1900-01-01'" %}
{% set max_ts = "timestamp '9999-12-31'" %}

{{ config(
    schema='mart',
    materialized='incremental',
    unique_key='prepayment_sk',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns'
) }}

with

prepayments as (
    select
        hospital_id,
        prepayment_id,
        patient_id,
        encounter_id,
        amount,
        payment_type,
        paid_at,
        origin_id,
        last_modified_at as prepayment_last_modified_at,
        deleted_at as prepayment_deleted_at
    from {{ ref('stg_palette__prepayments') }}
    where prepayment_id is not null
),

patients as (
    select
        hospital_id,
        patient_id,
        patient_name,
        patient_tel_no,
        patient_address,
        patient_address_detail,
        introducer_patient_id,
        introducer_patient_name,
        tag_fulls_by_top_level as patient_tag_fulls_by_top_level,
        tag_fulls_by_top_level_map as patient_tag_fulls_by_top_level_map,
        last_modified_at as patient_last_modified_at,
        deleted_at as patient_deleted_at
    from {{ ref('dim_palette__patients') }}
    where patient_id is not null
),

encounters as (
    select
        hospital_id,
        encounter_id,
        treatment_at,
        last_modified_at as encounter_last_modified_at
    from {{ ref('dim_palette__encounters') }}
    where encounter_id is not null
),

{% if is_incremental() and max_at is not none %}
modified_prepayment_ids as (
    select prepayment_id
    from prepayments
    where prepayment_last_modified_at > '{{ max_at }}'
        and prepayment_id is not null
),

modified_patient_ids as (
    select patient_id
    from patients
    where patient_last_modified_at > '{{ max_at }}'
        and patient_id is not null
),

modified_encounter_ids as (
    select encounter_id
    from encounters
    where encounter_last_modified_at > '{{ max_at }}'
        and encounter_id is not null
),

affected_prepayment_ids as (
    select prepayment_id
    from modified_prepayment_ids

    union

    select prepayment_id
    from prepayments
    where patient_id in (select patient_id from modified_patient_ids)
        and prepayment_id is not null

    union

    select prepayment_id
    from prepayments
    where encounter_id in (select encounter_id from modified_encounter_ids)
        and prepayment_id is not null
),

filtered_prepayments as (
    select *
    from prepayments
    where prepayment_id in (select prepayment_id from affected_prepayment_ids)
),
{% else %}
filtered_prepayments as (
    select * from prepayments
),
{% endif %}

final as (
    select
        {{ dbt_utils.generate_surrogate_key([
            'p.hospital_id',
            'p.prepayment_id'
        ]) }} as prepayment_sk,

        p.hospital_id,
        p.prepayment_id,
        p.patient_id,
        p.encounter_id,
        p.origin_id,

        case
            when p.encounter_id is null then null
            else
                'https://app.pltt.cloud/main/'
                || p.hospital_id
                || '/diagnosis/chart?e='
                || p.encounter_id
        end as chart_url,

        pt.patient_tag_fulls_by_top_level,
        pt.patient_tag_fulls_by_top_level_map,
        pt.patient_name,
        pt.patient_tel_no,
        pt.patient_address,
        pt.patient_address_detail,
        pt.introducer_patient_id,
        pt.introducer_patient_name,

        p.payment_type,
        case p.payment_type
            when 'DEPOSIT' then '입금'
            when 'PAYMENT' then '사용'
            when 'WITHDRAW' then '출금'
            when 'REFUND' then '환불'
            else p.payment_type
        end as payment_type_ko,

        p.amount,

        p.paid_at,
        e.treatment_at,

        case
            when p.payment_type in ('DEPOSIT', 'WITHDRAW') then p.paid_at
            when p.payment_type in ('PAYMENT', 'REFUND') then e.treatment_at
            else null
        end as prepayment_timeline_at,

        case
            when p.payment_type in ('DEPOSIT', 'REFUND') then p.amount
            else 0
        end as prepayment_in_amount,
        case
            when p.payment_type in ('PAYMENT', 'WITHDRAW') then p.amount
            else 0
        end as prepayment_out_amount,
        case
            when p.payment_type in ('DEPOSIT', 'REFUND') then p.amount
            when p.payment_type in ('PAYMENT', 'WITHDRAW') then p.amount * -1
            else null
        end as prepayment_delta,

        greatest(
            coalesce(p.prepayment_last_modified_at, {{ min_ts }}),
            coalesce(pt.patient_last_modified_at, {{ min_ts }}),
            coalesce(e.encounter_last_modified_at, {{ min_ts }})
        ) as last_modified_at,

        nullif(
            least(
                coalesce(p.prepayment_deleted_at, {{ max_ts }}),
                coalesce(pt.patient_deleted_at, {{ max_ts }})
            ),
            {{ max_ts }}
        ) as deleted_at,

        p.prepayment_deleted_at,
        pt.patient_deleted_at

    from filtered_prepayments p
    left join patients pt
        on p.hospital_id = pt.hospital_id
        and p.patient_id = pt.patient_id
    left join encounters e
        on p.hospital_id = e.hospital_id
        and p.encounter_id = e.encounter_id
)

select * from final
order by hospital_id, prepayment_timeline_at, prepayment_id
