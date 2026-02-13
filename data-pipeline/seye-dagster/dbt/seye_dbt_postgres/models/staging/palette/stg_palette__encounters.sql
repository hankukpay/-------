{{ config( indexes = [ {'columns': ['patient_id']} ] )}}
with

base_encounter as (
    select * from {{ ref('base_palette__encounter') }}
),

final as (
    select

        encounter_id,
        hospital_id,
        patient_id,
        attend_doctor_id,
        purpose_of_visit_id,
        consultation_tag_ids,
        claim_tag,
        is_first_day,
        medical_treatment_at_utc

    from base_encounter

)

select * from final
