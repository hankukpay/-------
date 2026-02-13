

with source as (

    select * from {{ source('fdw_palette_prod__public', 'order_v2') }}

),

renamed as (

    select
        "id" as order_id,
        "hospitalId" as hospital_id,
        "encounterId" as encounter_id,
        "code" as order_code,
        "name" as order_name,
        "coveredPrice" as covered_price,
        "nonCoveredPrice" as non_covered_price,
        "isSamePriceWithCovered",
        "selfBurdenRate" as self_burden_rate,
        "doctor",
        "isTaxable" as is_taxable,
        "isTemplate" as is_template,
        "medicalTreatmentAt" as medical_treatment_at_utc,
        "createdAt" as created_at_utc,
        "updatedAt" as updated_at_utc,
        "deletedAt" as deleted_at_utc,
        "type",
        "originId" as origin_id,
        "capacityPerDay" as capacity_per_day,
        "countPerDay" as count_per_day,
        "days",
        "category",
        "isInHospital" as is_in_hospital,
        "usage",
        "count",
        "modality",
        "shortagePreventOrderId" as shortage_prevent_order_id,
        "diagnosisType" as diagnosis_type,
        "screeningType" as screening_type,
        "ageType" as age_type,
        "timeType" as time_type,
        "priority",
        "weight",
        "isAllergy" as is_allergy,
        "price",
        "uuid",
        "originName" as origin_name,
        "standard",
        "traitId" as trait_id,
        "isDraft" as is_draft,
        "ticketUseId" as ticket_use_id,
        coalesce("discountPrice", price) as discount_price,
        "couponAppliedId" as coupon_applied_id

    from source
    where "hospitalId" = '1246'
        and "deletedAt" is null

),

transform as (

    select

        *,

        case
            when self_burden_rate = 'NON_COVERED' then false
            else true
        end as is_covered,

        case
            when "count" is null then capacity_per_day * days
            else "count"
        end as order_qty,

        doctor->>'name' as doctor_name

    from renamed

),

final as (

    select

        *,

        price * order_qty as total_price,
        discount_price * order_qty as total_discount_price

    from transform

)

select * from final

