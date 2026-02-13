import { sql } from 'drizzle-orm';

export const seyePrepaymentQuery = sql`
SELECT t1.id                                    as "prepayment_id",
       t1."patientId"                           as "patient_id",
       t1."encounterId"                         as "encounter_id",
       t1."paymentItemId"                       as "payment_item_id",
       t2."name"                                as "환자명",
       t1."paymentType"                         as "결제유형",
       t1."depositType"                         as "입금수단",
       t1."amount"                              as "금액",
       t1."taxType"                             as "과세여부",
       t1."createdAt" AT TIME ZONE 'Asia/Seoul' as "결제일시"
FROM public.prepayment t1
         LEFT JOIN public.patient t2 ON t1."patientId" = t2.id
WHERE t1."hospitalId" = 1246
  AND t1."deletedAt" IS NULL
ORDER BY "patient_id", "prepayment_id";
`;
