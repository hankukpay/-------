export interface SendResult {
  recipientNo: string;
  resultCode: number;
  resultMessage: string;
  recipientSeq: number;
  recipientGroupingKey: string;
}

export interface ResponseData {
  requestId: string;
  statusCode: string; //요청 상태 코드(1:요청 중, 2:요청 완료, 3:요청 실패)
  senderGroupingKey: string;
  sendResultList: SendResult[];
}

export interface ResponseBody {
  data: ResponseData;
}

export interface ResponseHeader {
  isSuccessful: boolean;
  resultCode: number;
  resultMessage: string;
}

export interface SmsResponse {
  header: ResponseHeader;
  body: ResponseBody;
}

export function ToastSmsResStatusCodeToName(statusCode: string): string {
  switch (statusCode) {
    case '1':
      return '요청 중';
    case '2':
      return '요청 완료';
    case '3':
      return '요청 실패';
    default:
      return '알 수 없음';
  }
}
