/**
 * https://api.ncloud-docs.com/docs/ko/ai-application-service-sens-smsv2
 * ncloud 사용 중에 Toast 로 변경 되면서 응답 기준으로 변경 필요 2024-10-28
 */
export interface BizSmsResponseInterface {
  requestId: string;
  requestTime: string; // yyyy-MM-dd'T'HH:mm:ss.SSS
  statusCode: string;
  statusName: string;
}
