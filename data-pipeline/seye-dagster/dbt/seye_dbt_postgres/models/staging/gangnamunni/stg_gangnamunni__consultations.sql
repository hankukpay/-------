with source as (
    select * from {{ source('dlt_gangnamunni', 'consultations_resource') }}
)

select

    *

from source