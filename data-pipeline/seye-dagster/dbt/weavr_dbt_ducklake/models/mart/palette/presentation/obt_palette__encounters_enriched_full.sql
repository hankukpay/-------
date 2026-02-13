{% set max_at = get_watermark_value() %}
{% set min_ts = "timestamp '1900-01-01'" %}
{% set max_ts = "timestamp '9999-12-31'" %}

{{ config(
    schema='mart',
    materialized='incremental',
    unique_key='encounter_sk',
    incremental_strategy='delete+insert',
    on_schema_change='append_new_columns'
) }}

with

encounters as (
    select
        hospital_id,
        encounter_id,
        patient_id,
        claim_type,
        treatment_at,
        doctor_member_id,
        doctor_name,
        purpose_of_visit_id,
        purpose_of_visit_detail,
        is_first_visit,
        tag_fulls_by_top_level as encounter_tag_fulls_by_top_level,
        tag_fulls_by_top_level_map as encounter_tag_fulls_by_top_level_map,
        last_modified_at as encounter_last_modified_at,
        deleted_at as encounter_deleted_at
    from {{ ref('dim_palette__encounters') }}
    where encounter_id is not null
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

visit_purposes as (
    select
        hospital_id,
        visit_purpose_id,
        visit_purpose_name
    from {{ ref('dim_palette__visit_purposes') }}
),

points_src as (
    select
        hospital_id,
        encounter_id,
        usage_type,
        price,
        point,
        deleted_at,
        last_modified_at
    from {{ ref('stg_palette__points') }}
    where encounter_id is not null
),

points as (
    select
        hospital_id,
        encounter_id,
        sum(case when usage_type = 'USE' then point else 0 end) as point_use_amount,
        sum(case when usage_type = 'CHARGE' then price else 0 end) as point_charge_amount,
        sum(case when usage_type = 'REFUND' then price else 0 end) as point_refund_amount,
        max(last_modified_at) as point_last_modified_at
    from points_src
    where deleted_at is null
    group by 1, 2
),

ticket_purchases_src as (
    select
        hospital_id,
        encounter_id,
        discount_price,
        deleted_at,
        last_modified_at
    from {{ ref('stg_palette__ticket_purchases') }}
    where encounter_id is not null
),

ticket_purchases as (
    select
        hospital_id,
        encounter_id,
        sum(discount_price) as ticket_purchase_amount,
        max(last_modified_at) as ticket_purchase_last_modified_at
    from ticket_purchases_src
    where deleted_at is null
    group by 1, 2
),

ticket_refunds_src as (
    select
        hospital_id,
        encounter_id,
        refund_amount,
        deleted_at,
        last_modified_at
    from {{ ref('stg_palette__ticket_refunds') }}
    where encounter_id is not null
),

ticket_refunds as (
    select
        hospital_id,
        encounter_id,
        sum(refund_amount) as ticket_refund_amount,
        max(last_modified_at) as ticket_refund_last_modified_at
    from ticket_refunds_src
    where deleted_at is null
    group by 1, 2
),

{% if is_incremental() and max_at is not none %}
modified_patient_ids as (
    select distinct patient_id
    from patients
    where patient_last_modified_at > '{{ max_at }}'
        and patient_id is not null
),

affected_encounter_ids as (
    select distinct encounter_id
    from encounters
    where encounter_last_modified_at > '{{ max_at }}'
        and encounter_id is not null

    union

    select distinct encounter_id
    from encounters
    where patient_id in (select patient_id from modified_patient_ids)
        and encounter_id is not null

    union

    select distinct encounter_id
    from points_src
    where last_modified_at > '{{ max_at }}'
        and encounter_id is not null

    union

    select distinct encounter_id
    from ticket_purchases_src
    where last_modified_at > '{{ max_at }}'
        and encounter_id is not null

    union

    select distinct encounter_id
    from ticket_refunds_src
    where last_modified_at > '{{ max_at }}'
        and encounter_id is not null
),

filtered_encounters as (
    select *
    from encounters
    where encounter_id in (select encounter_id from affected_encounter_ids)
),
{% else %}
filtered_encounters as (
    select * from encounters
),
{% endif %}

final as (
    select
        {{ dbt_utils.generate_surrogate_key([
            'e.hospital_id',
            'e.encounter_id'
        ]) }} as encounter_sk,

        e.hospital_id,
        e.encounter_id,
        e.patient_id,

        'https://app.pltt.cloud/main/'
            || e.hospital_id
            || '/diagnosis/chart?e='
            || e.encounter_id as chart_url,

        p.patient_tag_fulls_by_top_level,
        p.patient_tag_fulls_by_top_level_map,
        p.patient_name,
        p.patient_tel_no,
        p.patient_address,
        p.patient_address_detail,
        p.introducer_patient_id,
        p.introducer_patient_name,

        e.treatment_at,
        e.encounter_tag_fulls_by_top_level,
        e.encounter_tag_fulls_by_top_level_map,
        e.claim_type,
        e.doctor_member_id,
        e.doctor_name,
        e.purpose_of_visit_id,
        vp.visit_purpose_name,
        e.purpose_of_visit_detail,
        e.is_first_visit,

        coalesce(pt.point_use_amount, 0) as point_use_amount,
        coalesce(pt.point_charge_amount, 0) as point_charge_amount,
        coalesce(pt.point_refund_amount, 0) as point_refund_amount,

        coalesce(tp.ticket_purchase_amount, 0) as ticket_purchase_amount,
        coalesce(tr.ticket_refund_amount, 0) as ticket_refund_amount,

        greatest(
            coalesce(e.encounter_last_modified_at, {{ min_ts }}),
            coalesce(p.patient_last_modified_at, {{ min_ts }}),
            coalesce(pt.point_last_modified_at, {{ min_ts }}),
            coalesce(tp.ticket_purchase_last_modified_at, {{ min_ts }}),
            coalesce(tr.ticket_refund_last_modified_at, {{ min_ts }})
        ) as last_modified_at,

        nullif(
            least(
                coalesce(e.encounter_deleted_at, {{ max_ts }}),
                coalesce(p.patient_deleted_at, {{ max_ts }})
            ),
            {{ max_ts }}
        ) as deleted_at,

        e.encounter_deleted_at,
        p.patient_deleted_at

    from filtered_encounters e
    left join patients p
        on e.hospital_id = p.hospital_id
        and e.patient_id = p.patient_id
    left join visit_purposes vp
        on e.hospital_id = vp.hospital_id
        and e.purpose_of_visit_id = vp.visit_purpose_id
    left join points pt
        on e.hospital_id = pt.hospital_id
        and e.encounter_id = pt.encounter_id
    left join ticket_purchases tp
        on e.hospital_id = tp.hospital_id
        and e.encounter_id = tp.encounter_id
    left join ticket_refunds tr
        on e.hospital_id = tr.hospital_id
        and e.encounter_id = tr.encounter_id
)

select * from final
order by hospital_id, treatment_at

