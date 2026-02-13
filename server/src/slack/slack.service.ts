import { Inject, Injectable } from '@nestjs/common';
import { SLACK_MODULE_OPTIONS } from './slack.module-definition';
import { SlackModuleOptions } from './slack.module-options';
import { HttpService } from '@nestjs/axios';
import * as E from 'fp-ts/Either';
import { ErrSlackBadRequest } from './slack.error';
import { firstValueFrom, timeout } from 'rxjs';
import { AxiosHeaders, RawAxiosRequestHeaders } from 'axios';

export interface SlackMsg {
  webhookUrl: string;
  title: string;
  body: string;
}

@Injectable()
export class SlackService {
  constructor(
    @Inject(SLACK_MODULE_OPTIONS)
    private readonly options: SlackModuleOptions,
    private readonly httpService: HttpService,
  ) {}

  async send(slackMsg: SlackMsg): Promise<E.Either<ErrSlackBadRequest, undefined>> {
    try {
      const attachments = {
        title: slackMsg.title,
        text: slackMsg.body,
      };

      const req = this.httpService
        .request({
          method: 'POST',
          url: slackMsg.webhookUrl,
          data: { attachments: [attachments] },
          headers: this.getHeaders(),
        })
        .pipe(timeout({ each: this.options.timeout }));
      const res = await firstValueFrom(req);
      console.log(res.status);
      return E.right(undefined);
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrSlackBadRequest(e.message));
      }
      return E.left(new ErrSlackBadRequest('Unknown error'));
    }
  }

  private getHeaders(): RawAxiosRequestHeaders | AxiosHeaders {
    return {
      'Content-Type': 'application/json; charset=utf-8',
    };
  }
}
