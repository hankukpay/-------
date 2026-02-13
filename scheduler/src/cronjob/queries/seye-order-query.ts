import { sql } from 'drizzle-orm';

export const seyeOrderAndTicketPurchaseCombinedQuery = sql`
select 

  orders_or_ticket_purchase_id,
  encounter_id,
  order_or_ticket_code as "오더/티켓 코드",
  order_or_ticket_name as "오더/티켓 이름",
  price as "급여가격",
  price as "비급여가격",
  case when is_covered = true then '급여' else '비급여' end as "급여여부",
  order_or_ticket_qty as "수량",
  total_price as "할인전 총액",
  price as "할인전 가격",
  patient_id,
  type as "오더/티켓 구분",
  is_ticket_used as "티켓 사용 여부",
  total_discount_price as "할인후 총액",
  discount_price as "할인후 가격",
  ticket_count as "구매한 티켓 횟수",
  ticket_use_count as "사용한 티켓 횟수",
  ticket_use_id as "티켓 사용 ID",
  ticket_purchase_id as "티켓 구매 ID"
  
from dbt.seye_orders_and_ticket_purchase_combined

  where is_in_hospital = true and is_ticket_used = false
  
order by encounter_id, _order_by_weight nulls first;
`;
