import { Test } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as E from 'fp-ts/Either';
import { HttpModule } from '@nestjs/axios';
import { ToastSmsModule } from './toast-sms.module';
import { ToastSmsService } from './toast-sms.service';

describe('BizSsmService', () => {
  let service: ToastSmsService;
  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ envFilePath: ['.env'], isGlobal: true }),
        ToastSmsModule.forRootAsync({
          imports: [HttpModule],
          useFactory: (config: ConfigService) => ({
            baseUrl: config.get('TOAST_SMS_BASE_URL') ?? 'NOT_SET',
            appKey: config.get('TOAST_SMS_APP_KEY') ?? 'NOT_SET',
            secretKey: config.get('TOAST_SMS_SECRET_KEY') ?? 'NOT_SET',
            sendNo: config.get('TOAST_SMS_SEND_NO') ?? 'NOT_SET',
          }),
          inject: [ConfigService],
        }),
      ],
    }).compile();
    service = moduleRef.get<ToastSmsService>(ToastSmsService);
  });

  it('TEST 발송', async () => {
    const getValue = await service.sendAuthSMS('', '82', ['01012341234']);
    if (E.isLeft(getValue)) {
      console.log(getValue.left);
    }
    if (E.isRight(getValue)) {
      console.log(getValue.right);
    }
  });
});
