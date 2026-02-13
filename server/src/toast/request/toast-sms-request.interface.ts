export interface Recipient {
  recipientNo: string; //required format 01012345678
  countryCode?: string; //default: 82;
  internationalRecipientNo?: string;
  templateParameter?: Record<string, string>;
  recipientGroupingKey?: string;
}

/**
 * https://docs.nhncloud.com/ko/Notification/SMS/ko/api-guide/#sms_8
 */
export interface SmsRequest {
  templateId?: string;
  body: string;
  sendNo: string;
  requestDate?: string; //예약 일시(yyyy-MM-dd HH:mm) 현재로부터 최대 60일 이후까지 설정 가능
  senderGroupingKey?: string;
  recipientList: Recipient[];
  userId?: string;
  statsId?: string;
  originCode?: string;
  useConversion: boolean; //default: false;
}
