

with source as (

    select * from {{ source('fdw_palette_prod__public', 'palette_user') }}

),

renamed as (

    select
        "id" as palette_user_id,
        "name",
        "nameEn" as name_en,
        "color",
        "contactNo" as contact_no,
        "zipCode" as zip_code,
        "address",
        "addressDetail",
        "birthDate" as birth_date,
        "profileImageBlobKey",
        "profileColor",
        "updatedAt" as updated_at_utc,
        "regNo",
        "doctorInfo" as doctor_info

    from source

),

final as (

    select

        palette_user_id,
        name,
        name_en,
        contact_no,
        zip_code,
        address,
        birth_date,
        updated_at_utc,
        doctor_info

    from renamed

)

select * from final
order by palette_user_id

