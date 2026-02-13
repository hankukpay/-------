export enum BizContentTypeEnum {
  AD = 'AD',
  COMM = 'COMM',
}

export enum BizSmsTypeEnum {
  SMS = 'SMS',
  LMS = 'LMS',
  MMS = 'MMS',
}

export interface BizSmsFile {
  fileId?: string;
}

export interface BizSmsMessage {
  to: string;
  subject?: string; // LMS 에서만 사용 가능 최대 40byte
  content?: string; // SMS 최대 90byte LMS 최대 2000byte
}

/**
 * https://api.ncloud-docs.com/docs/ko/ai-application-service-sens-smsv2
 */
export interface BizSmsRequestInterface {
  type: BizSmsTypeEnum;
  contentType?: BizContentTypeEnum; // default comm
  countryCode?: string; // default 82
  from: string;
  subject?: string; // max 40byte
  content: string; // SMS 최대 90byte LMS 최대 2000byte
  messages: BizSmsMessage[]; // 개별 메시지 max 100
  files: BizSmsFile[];
  reserveTime?: string; //'yyyy-MM-dd HH:mm'
  reserveTimeZone?: string;
}
