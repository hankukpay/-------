

with source as (

    select * from {{ source('fdw_palette_prod__public', 'encounter') }}

),

renamed as (

    select
        "id" as "encounter_id",
        "hospitalId" as "hospital_id",
        "patientId" as "patient_id",
        "patientQualificationId",
        "encounterMemberId",
        "attendDoctorId" as "attend_doctor_id",
        "diagnosisWaitingListId",
        "claimType",
        "selectedSelfBurdenCode",
        "requestedMedicalInstNo",
        "purposeOfVisitId" as "purpose_of_visit_id",
        "purposeOfVisitDetail" as "purpose_of_visit_detail",
        "isPregnancy",
        "medicalTreatmentAt" as "medical_treatment_at_utc",
        "createdAt" as "created_at",
        "itsId",
        "prescriptionIssueNo",
        "encounterApplicationId",
        "paymentAssuranceId",
        "deletedAt",
        "isFirstDay" as "is_first_day",
        "deletedReason",
        "updatedAt",
        "claimTag" as "claim_tag",
        "memo",
        "medicalEndedAt",
        "dischargedAt",
        "version",
        "treatmentResult",
        "consultationTagIds"::bigint[] as "consultation_tag_ids",
        "isEmergency",
        "selectedCareOrderId",
        "forceRareIncurableSubsidy",
        "encounterType",
        "type",
        "isNemonicPrint"

    from source
    where "hospitalId" = '1246'
        and "deletedAt" is null

)

select * from renamed

