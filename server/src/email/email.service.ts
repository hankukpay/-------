import { Inject, Injectable } from '@nestjs/common';
import { EmailModuleOptions } from './email.module-options';
import { Body, Content, Destination, SendEmailCommand, SESClient } from '@aws-sdk/client-ses';
import { SendEmailRequest } from '@aws-sdk/client-ses/dist-types/models/models_0';
import * as E from 'fp-ts/Either';
import * as _ from 'lodash';
import { ErrEmailBadRequest } from './email.error';
import { BIZ_SES_MODULE_OPTIONS } from './email.module-definition';

@Injectable()
export class EmailService {
  private client: SESClient;

  constructor(
    @Inject(BIZ_SES_MODULE_OPTIONS)
    private readonly options: EmailModuleOptions,
  ) {
    this.client = new SESClient({ region: this.options.region });
  }

  async sendSimpleEmail(args: { subject: string; html: string; text: string; addresses: string[] }): Promise<E.Either<ErrEmailBadRequest, string>> {
    try {
      const input: SendEmailRequest = {
        Destination: this.getDestination(args.addresses),
        Message: {
          Body: this.getBody(args.html, args.text),
          Subject: this.getEmailContents(args.subject),
        },
        Source: this.options.source,
      };
      const command = new SendEmailCommand(input);
      const response = await this.client.send(command);
      if (!_.isNil(response.MessageId)) {
        return E.right(response.MessageId);
      }
      throw new ErrEmailBadRequest(JSON.stringify(response));
    } catch (e) {
      if (e instanceof Error) {
        E.left(new ErrEmailBadRequest(e.message));
      }
      return E.left(new ErrEmailBadRequest('Unknown error'));
    }
  }

  private getDestination(addresses: string[]): Destination {
    return {
      BccAddresses: [],
      CcAddresses: [],
      ToAddresses: addresses,
    };
  }

  private getBody(html: string, text: string): Body {
    return {
      Html: this.getEmailContents(html),
      Text: this.getEmailContents(text),
    };
  }

  private getEmailContents(content: string): Content {
    return {
      Charset: 'UTF-8',
      Data: content,
    };
  }
}
