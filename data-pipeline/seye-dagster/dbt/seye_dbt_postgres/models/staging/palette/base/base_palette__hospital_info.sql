with source as (

    select * from {{ source('fdw_palette_prod__public', 'hospital_info') }}

),

renamed as (

    select

        "hospitalId" as hospital_id,
        name,
        "zipCode" as zip_code,
        address,
        "addressDetail" as address_detail,
        "businessRegNo" as business_reg_no,
        "hospitalChiefName" as hospital_chief_name,
        subject,
        "appliedDate" as applied_date,
        "obsoleteDate" as obsolete_date

    from source

)

select * from renamed
