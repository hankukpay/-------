with

base_payments as (
    select * from {{ ref('base_palette__payment') }}
),

base_payment_items_pivot as (
    select * from {{ ref('base_palette__payment_items_pivot') }}
),

base_subsidy_items_pivot as (
    select * from {{ ref('base_palette__subsidy_items_pivot') }}
),

joined as (
    select

        t1.payment_id,
        t1.hospital_id,
        t1.patient_id,
        t1.encounter_id,
        t1.copayment,
        t1.copayment100,
        t1.copayment_non_covered,
        t1.total_charge,
        t1.nhis_charge,
        t1.car_insurance_charge,
        t1.total_copayment,
        t1.total_patient_liability,

        coalesce(t2.cash, 0) as cash,
        coalesce(t2.credit, 0) as credit,
        coalesce(t2.discount, 0) as discount,
        coalesce(t2.prepayment, 0) as prepayment,
        coalesce(t2.cash_via_bank_transfer, 0) as cash_via_bank_transfer,
        coalesce(t2.cash_direct_payment, 0) as cash_direct_payment,
        coalesce(t2.cash_receipt, 0) as cash_receipt,
        t2.discount_reasons,
        coalesce(t2.total_paid, 0) as total_paid,
        coalesce(t2.total_paid_excluding_discount_and_prepayment, 0) as total_paid_excluding_discount_and_prepayment,

        coalesce(t3.total_subsidy, 0) as total_subsidy

    from base_payments t1
    left join base_payment_items_pivot t2
        on t1.payment_id = t2.payment_id
    left join base_subsidy_items_pivot t3
        on t1.payment_id = t3.payment_id
),

calc_totals as (
    select

        *,

        case
            when total_patient_liability > (total_paid + total_subsidy)
                then total_patient_liability - (total_paid + total_subsidy)
                else 0
            end as remaining_patient_liability,

        case
            when total_patient_liability < (total_paid + total_subsidy)
                then (total_paid + total_subsidy) - total_patient_liability
                else 0
            end as overpaid_amount

    from joined

),

final as (
    select

        payment_id,
        hospital_id,
        patient_id,
        encounter_id,
        total_charge,
        total_copayment,
        nhis_charge,
        total_patient_liability,
        copayment_non_covered,

        cash,
        credit,
        discount,
        prepayment,
        cash_via_bank_transfer,
        cash_direct_payment,
        cash_receipt,
        discount_reasons,
        total_paid,
        total_paid_excluding_discount_and_prepayment,

        total_subsidy,

        remaining_patient_liability,
        overpaid_amount

    from calc_totals

)

select * from final
