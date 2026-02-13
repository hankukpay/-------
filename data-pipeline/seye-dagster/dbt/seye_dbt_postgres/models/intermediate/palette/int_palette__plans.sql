{{ config(
    indexes = [
        {'columns': ['encounter_id']},
    ]
) }}

with

plans as (
    select * from {{ ref('stg_palette__plans') }}
),

encounters as (
    select * from {{ ref('stg_palette__encounters') }}
),

patients as (
    select * from {{ ref("stg_palette__patients_seye") }}
),

fallback_encounter as (

    select

        t1.plan_id,
        min(t4.encounter_id) as encounter_id

    from plans t1
    left join patients t2
        on t1.patient_id = t2.patient_id and t2.patient_type = 'PATIENT'
    left join patients t3
        on t2.patient_id is null
            and t1.patient_name = t3.patient_name
            and t1.patient_phone = t3.patient_phone
            and t3.patient_type = 'PATIENT'
    left join encounters t4
        on coalesce(t2.patient_id, t3.patient_id) = t4.patient_id
            and date_trunc('day', t1.start_at_utc at time zone 'Asia/Seoul')
                = date_trunc('day', t4.medical_treatment_at_utc at time zone 'Asia/Seoul')
    group by t1.plan_id

),

match_encounter as (
    select

        {{ dbt_utils.star(
            from=ref('stg_palette__plans'),
            except=['encounter_id'],
            relation_alias='plans'
        ) }},

        coalesce(plans.encounter_id, fallback_encounter.encounter_id) as encounter_id,
        case
            when plans.encounter_id is not null then 'PLAN'
            when fallback_encounter.encounter_id is not null then 'FALLBACK'
            else 'NONE'
        end as encounter_mapping_type

    from plans
    left join fallback_encounter
        on plans.plan_id = fallback_encounter.plan_id
)

select
    *
from match_encounter
