import { Inject, Injectable } from '@nestjs/common';
import { BIZ_SMS_MODULE_OPTIONS } from './biz-sms.module-definition';
import { BizSmsModuleOptions } from './biz-sms.module-options';
import { HttpService } from '@nestjs/axios';
import { createHmac } from 'crypto';
import * as E from 'fp-ts/Either';
import * as _ from 'lodash';
import { ErrBizSmsBadRequest, ErrBizSmsInternalServer } from './biz-sms.error';
import { BizSmsResponseInterface } from './response/biz-sms-response.interface';
import { BizContentTypeEnum, BizSmsRequestInterface, BizSmsTypeEnum } from './request/biz-sms-request.interface';
import { AxiosHeaders, RawAxiosRequestHeaders } from 'axios';
import { firstValueFrom, timeout } from 'rxjs';

@Injectable()
export class BizSmsService {
  constructor(
    @Inject(BIZ_SMS_MODULE_OPTIONS)
    private readonly options: BizSmsModuleOptions,
    private readonly httpService: HttpService,
  ) {}

  async sendCommonSMS(
    content: string,
    countryCode: string,
    mobiles: string[],
  ): Promise<E.Either<ErrBizSmsBadRequest | ErrBizSmsInternalServer, BizSmsResponseInterface>> {
    try {
      const method = 'POST';
      const baseURL = this.options.baseUrl;
      const url = `${this.options.serviceUrl}${this.options.serviceId}/messages`;
      const headers = this.getHeaders(method, url, _.now().toString());
      const data = this.getCommonContentData(BizSmsTypeEnum.SMS, BizContentTypeEnum.COMM, content, countryCode, mobiles);

      const req = this.httpService
        .request<BizSmsResponseInterface>({
          method: method,
          headers: headers,
          baseURL: baseURL,
          url: url,
          data: data,
        })
        .pipe(timeout({ each: this.options.timeOutMil }));
      const response = await firstValueFrom(req);
      if (!_.isNil(response.data) && _.isEqual('202', response.data.statusCode)) {
        return E.right(response.data);
      }
      return E.left(new ErrBizSmsBadRequest(JSON.stringify(response)));
    } catch (e: any) {
      if (e instanceof Error) {
        return E.left(new ErrBizSmsInternalServer(e.message));
      }
      return E.left(new ErrBizSmsInternalServer('unknown error'));
    }
  }

  private getCommonContentData(
    type: BizSmsTypeEnum,
    contentType: BizContentTypeEnum,
    content: string,
    countryCode: string,
    mobileNo: string[],
  ): BizSmsRequestInterface {
    return {
      type: type,
      contentType: contentType,
      countryCode: countryCode,
      from: this.options.from,
      content: content,
      messages: _.isEmpty(mobileNo)
        ? []
        : mobileNo.map((e) => {
            return { to: e };
          }),
      files: [],
    };
  }

  private getHeaders(method: string, url: string, timestamp: string): RawAxiosRequestHeaders | AxiosHeaders {
    return {
      'Content-Type': 'application/json; charset=utf-8',
      'x-ncp-apigw-timestamp': timestamp,
      'x-ncp-iam-access-key': this.options.accessKey,
      'x-ncp-apigw-signature-v2': this.getSignature(method, url, timestamp),
    };
  }

  private getSignature(method: string, url: string, timestamp: string): string {
    try {
      const space = ' ';
      const newLine = '\n';
      const hmac = createHmac('SHA256', this.options.secretKey);
      hmac.update(method);
      hmac.update(space);
      hmac.update(url);
      hmac.update(newLine);
      hmac.update(timestamp);
      hmac.update(newLine);
      hmac.update(this.options.accessKey);
      return hmac.digest('base64');
    } catch (e) {
      throw e;
    }
  }
}
