

with source as (

    select * from {{ source('fdw_palette_prod__public', 'plan') }}

),

renamed as (

    select
        "id" as plan_id,
        "hospitalId" as hospital_id,
        "categoryId" as category_id,
        "startAt" as start_at_utc,
        "endAt" as end_at_utc,
        "color",
        "attendDoctorId" as attend_doctor_id,
        "managerMemberId" as manager_member_id,
        "waitingListId" as waiting_list_id,
        "createdAt" as created_at_utc,
        "updatedAt" as updated_at_utc,
        "deletedAt" as deleted_at_utc,
        "type",
        "businessId" as business_id,
        "bizItemId" as biz_item_id,
        "bookingId" as booking_id,
        "patientId" as patient_id,
        "patientName" as patient_name,
        "patientTelNo" as _orig_patient_tel_no,
        "patientBirthDate" as patient_birth_date,
        "encounterId" as encounter_id,
        "registerDate" as register_date,
        "status",
        "disabledSendCrm" as disabled_send_crm,
        "createMemberId" as create_member_id,
        "visitPurpose" as visit_purpose,
        "detailVisitPurposes" as detail_visit_purposes,
        "scheduleId" as schedule_id,
        "medipassId" as medipass_id,
        "meta",
        "name",
        "arrivedAt" as arrived_at_utc,
        "scheduleTag" as schedule_tag,
        "scheduleTagSubTypes" as schedule_tag_sub_types,
        "patientGender" as patient_gender,
        "cancelInfoIsNoShow" as cancel_is_no_show,
        "cancelInfoReason" as cancel_reason,
        "cancelInfoDateTime" as canceled_at_utc,
        "cancelInfoMemberId" as canceled_by_member_id,
        "cancelInfoCanceledBy" as canceled_by_member_name,
        "isExternal" as is_external,
        "requestMessage" as request_message,
        "memoBlocks" -> 0 -> 'data' ->> 'text' AS memo_first_line,
        "memoBlocks" as memo_blocks,
        "originId" as origin_id

    from source
    where "hospitalId" = '1246'
        and "originId" is null
        and "deletedAt" is null

),

final as (

    select

        *,

        regexp_replace("_orig_patient_tel_no", '[^0-9+]', '', 'g') as patient_phone,

        case status
            when 'COMPLETED' then '내원성공'
            when 'ENCOUNTER_CREATED' then '내원성공'
            when 'CONFIRMED' then '예약접수성공'
            when 'CANCELED' then '예약접수취소'
            when 'NO_SHOW' then '내원 부도'
            else status
        end as status_ko,

        substring(memo_first_line from '\[(.*?)\]') AS lead_matching_key,
        split_part(substring(memo_first_line from '&lt;&lt;(.*?)&gt;&gt;'), ':', 1) AS memo_meta_key,
        split_part(substring(memo_first_line from '&lt;&lt;(.*?)&gt;&gt;'), ':', 2) AS memo_meta_value,

        meta->>'type' as plan_meta_type

    from renamed

)

select * from final

