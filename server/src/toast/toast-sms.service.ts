import { Inject, Injectable } from '@nestjs/common';
import { ToastSmsModuleOptions } from './toast-sms.module-options';
import { TOAST_SMS_MODULE_OPTIONS } from './toast-sms.module-definition';
import { HttpService } from '@nestjs/axios';
import * as E from 'fp-ts/Either';
import { AxiosHeaders, AxiosResponse, RawAxiosRequestHeaders } from 'axios';
import { Recipient, SmsRequest } from './request/toast-sms-request.interface';
import { v4 as uuidv4 } from 'uuid';
import { firstValueFrom, timeout } from 'rxjs';
import { ResponseData, SmsResponse, ToastSmsResStatusCodeToName } from './response/toast-sms-response.interface';
import { ErrToastSmsBadRequest, ErrToastSmsInternalServer } from './toast-sms.error';
import { BizSmsResponseInterface } from '../biz-sms/response/biz-sms-response.interface';
import { DateTimeUtils } from '../common/date-time.utils';

@Injectable()
export class ToastSmsService {
  constructor(
    @Inject(TOAST_SMS_MODULE_OPTIONS)
    private readonly options: ToastSmsModuleOptions,
    private readonly httpService: HttpService,
  ) {}

  async sendCommonSMS(
    content: string,
    countryCode: string,
    mobiles: string[],
  ): Promise<E.Either<ErrToastSmsBadRequest | ErrToastSmsInternalServer, BizSmsResponseInterface>> {
    const reulst = await this.sendAuthSMS(content, countryCode, mobiles);
    if (E.isLeft(reulst)) {
      return E.left(reulst.left);
    }
    return E.right({
      requestId: reulst.right.requestId,
      requestTime: DateTimeUtils.utcNow().format(DateTimeUtils.ISO_STANDARD_DATE_TIME),
      statusCode: reulst.right.statusCode,
      statusName: reulst.right.statusCode ? ToastSmsResStatusCodeToName(reulst.right.statusCode) : 'UNKNOWN',
    });
  }

  async sendAuthSMS(
    content: string,
    countryCode: string,
    mobiles: string[],
  ): Promise<E.Either<ErrToastSmsBadRequest | ErrToastSmsInternalServer, ResponseData>> {
    try {
      const method = 'POST';
      const baseURL = this.options.baseUrl;
      const url = `/sms/v3.0/appKeys/${this.options.appKey}/sender/auth/sms`;
      const headers = this.getHeaders();
      const data = this.getRequest(content, countryCode, mobiles);
      const req = this.httpService
        .request<SmsResponse>({
          method: method,
          headers: headers,
          baseURL: baseURL,
          url: url,
          data: data,
        })
        .pipe(timeout({ each: 1000 }));
      const response = await firstValueFrom(req);
      if (this.isSuccessful(response) && response.data.header.isSuccessful) {
        return E.right(response.data.body.data);
      }
      return E.left(new ErrToastSmsBadRequest(`Toast SMS Error: ${JSON.stringify(response.data.header)}`));
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrToastSmsInternalServer(`Toast SMS Error: ${e.message}`));
      }
      return E.left(new ErrToastSmsInternalServer('Toast SMS Error: unknown error'));
    }
  }

  private isSuccessful(response: AxiosResponse): boolean {
    return response.status >= 200 && response.status < 300;
  }

  private getRequest(content: string, countryCode: string, mobiles: string[]): SmsRequest {
    const groupKey = uuidv4();
    const recipientList: Recipient[] = [];
    mobiles.map((mobile, index) => {
      recipientList.push({
        recipientNo: mobile,
        countryCode: countryCode,
        recipientGroupingKey: `${groupKey}-${index}`,
      });
    });
    return {
      sendNo: this.options.sendNo,
      body: content,
      senderGroupingKey: groupKey,
      recipientList: recipientList,
      useConversion: false,
    };
  }

  private getHeaders(): RawAxiosRequestHeaders | AxiosHeaders {
    return {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Secret-Key': `${this.options.secretKey}`,
    };
  }
}
