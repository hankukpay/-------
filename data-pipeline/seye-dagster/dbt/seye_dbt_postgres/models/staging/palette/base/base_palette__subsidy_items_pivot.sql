

with source as (

    select * from {{ source('fdw_palette_prod__public', 'subsidy_item') }}

),

renamed as (

    select
        "id" as "subsidy_item_id",
        "hospitalId" as "hospital_id",
        "paymentId" as "payment_id",
        "type",
        "amount",
        "deletedAt" as "deleted_at",
        "deletePerformMemberId",
        "createPerformMemberId",
        "createdAt"

    from source
    where "hospitalId" = '1246'
        and "deletedAt" is null

),

pivot as (

    select

        payment_id,
        sum(case when type = 'RARE_INCURABLE_DISEASE' then amount else 0 end) as rare_incurable_disease,
        sum(case when type = 'NATIONAL_DISASTER_MEDICAL_EXPENSES'
            then amount
            else 0
            end) as national_disaster_medical_expenses,
        sum(case when type = 'FIRST_MEDICAL_INSTITUTION_CHRONIC_DISEASE_EXAMINATION_VOUCHER'
            then amount
            else 0
            end) as first_medical_institution_chronic_disease_examination_voucher,
        sum(case when type = 'PREGNANT_WOMEN' then amount else 0 end) as pregnant,
        sum(case when type = 'LIFE_MAINTENANCE' then amount else 0 end) as life_maintenance,
        sum(case when type = 'HPV' then amount else 0 end) as hpv,
        sum(case when type = 'DISABLED_PERSON_ATTENDING_DOCTOR'
            then amount
            else 0
            end) as disabled_person_attending_doctor,
        sum(case when type = 'DISABILITY' then amount else 0 end) as disability,
        sum(case when type = 'COVID19' then amount else 0 end) as covid19

    from renamed
    group by payment_id

),

final as (

    select

        payment_id,
        rare_incurable_disease,
        national_disaster_medical_expenses,
        first_medical_institution_chronic_disease_examination_voucher,
        pregnant,
        life_maintenance,
        hpv,
        disabled_person_attending_doctor,
        disability,
        covid19,
        rare_incurable_disease
            + national_disaster_medical_expenses
            + first_medical_institution_chronic_disease_examination_voucher
            + pregnant
            + life_maintenance
            + hpv
            + disabled_person_attending_doctor
            + disability
            + covid19 as total_subsidy

    from pivot

)



select * from final

