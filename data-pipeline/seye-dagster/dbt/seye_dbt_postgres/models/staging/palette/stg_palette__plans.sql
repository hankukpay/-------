with

base_plans as (

    select * from {{ ref('base_palette__plan') }}

),

final as (

    select

        plan_id,
        hospital_id,
        patient_id,
        patient_phone,
        patient_name,
        status,
        memo_first_line,
        status_ko,
        encounter_id,
        memo_meta_key,
        memo_meta_value,
        lead_matching_key,
        start_at_utc,
        end_at_utc,
        created_at_utc,
        updated_at_utc,
        cancel_is_no_show,
        cancel_reason,
        canceled_at_utc,
        canceled_by_member_id,
        type,
        plan_meta_type

    from base_plans

)

select * from final
