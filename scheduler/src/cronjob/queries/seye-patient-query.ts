import { sql } from 'drizzle-orm';

export const seyePatientQuery = sql`
SELECT t1.id                                        as patient_id,
       t1.name                                      as "환자명",
       t1."birthDate"                               as "생년월일",
       t1."telNo"                                   as "전화번호",
       t1."address"                                 as "주소",
       t1."addressDetail"                           as "상세주소",
       t1."zipCode"                                 as "우편번호",
       t1."gender"                                  as "성별",
       t1."type"                                    as "예비환자여부",
       t1."introducerPatientId"                     as "소개환자ID",
       t1."lastVisitedAt" AT TIME ZONE 'Asia/Seoul' as "최종방문일",
       ARRAY_AGG(DISTINCT t2."fullName")
       FILTER (WHERE t2."fullName" LIKE '국적/%')     AS "국적태그",
       ARRAY_AGG(DISTINCT t2."fullName")
       FILTER (WHERE t2."fullName" LIKE '내원경로/%')   AS "내원경로태그",
       ARRAY_AGG(DISTINCT t2."fullName")
       FILTER (WHERE t2."fullName" LIKE '멤버쉽/%')    AS "멤버쉽태그",
       ARRAY_AGG(DISTINCT t2."fullName")
       FILTER (WHERE t2."fullName" LIKE '상담/%')     AS "상담태그",
       ARRAY_AGG(DISTINCT t2."fullName")
       FILTER (WHERE t2."fullName" LIKE '에이전시/%')   AS "에이전시태그",
       ARRAY_AGG(DISTINCT t2."fullName")
       FILTER (WHERE t2."fullName" LIKE '환자유형/%')   AS "환자유형태그",
       ARRAY_AGG(DISTINCT t2."fullName")
       FILTER (WHERE t2."fullName" LIKE '회원권/%')    AS "회원권태그",
       ARRAY_AGG(DISTINCT t2."fullName") FILTER (
           WHERE t2."fullName" NOT LIKE '국적/%'
               AND t2."fullName" NOT LIKE '내원경로/%'
               AND t2."fullName" NOT LIKE '멤버쉽/%'
               AND t2."fullName" NOT LIKE '상담/%'
               AND t2."fullName" NOT LIKE '에이전시/%'
               AND t2."fullName" NOT LIKE '환자유형/%'
               AND t2."fullName" NOT LIKE '회원권/%'
           )                                        AS "기타태그"
FROM public.patient t1
         LEFT JOIN public.tag t2 ON t2.id = ANY (t1."patientTagIds"::bigint[])
WHERE t1."hospitalId" = 1246
  AND t1."deletedAt" IS NULL
  AND t1."type" = 'PATIENT'
GROUP BY t1.id
ORDER BY t1.id;
`;
