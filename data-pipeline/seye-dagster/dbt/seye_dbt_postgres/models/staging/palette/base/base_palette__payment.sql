

with source as (

    select * from {{ source('fdw_palette_prod__public', 'payment') }}

),

renamed as (

    select
        "id" as "payment_id",
        "hospitalId" as "hospital_id",
        "encounterId" as "encounter_id",
        "copayment",
        "copayment100",
        "copaymentNonCovered" as "copayment_non_covered",
        "totalCharge" as "total_charge",
        "nhisCharge" as "nhis_charge",
        "lifeSubsidyRemain",
        "pregnantSubsidyRemain",
        "nhisApprovalId",
        "nhisCancelId",
        "patientQualificationAt",
        "needNhisApprove",
        "createdAt" as "created_at_utc",
        "carInsuranceCharge" as "car_insurance_charge",
        "deletedAt",
        "copaymentNonCoveredTax",
        "checkUpCopayment",
        "checkUpNhisCharge",
        "patientId" as "patient_id",
        "introducerPatientId",
        "medicalTreatmentAt",
        "introducerPatientName",
        "patientName" as "patient_name",
        "isDraft",
        "copaymentDiscountNonCovered",
        "copaymentDiscountNonCoveredTax"

    from source
    where "hospitalId" = '1246'
        and "deletedAt" is null

),

final as (

    select

        payment_id,
        hospital_id,
        encounter_id,
        copayment,
        copayment100,
        copayment_non_covered,
        total_charge,
        nhis_charge,
        car_insurance_charge,
        patient_id,
        patient_name,
        created_at_utc,

        copayment + copayment100 + copayment_non_covered as total_patient_liability,
        copayment + copayment100 as total_copayment

    from renamed

)

select * from final

