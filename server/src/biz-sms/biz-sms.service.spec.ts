import { Test } from '@nestjs/testing';
import { BizSmsService } from './biz-sms.service';
import { BizSmsModule } from './biz-sms.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as E from 'fp-ts/Either';
import * as _ from 'lodash';
import { HttpModule } from '@nestjs/axios';

describe('BizSsmService', () => {
  let service: BizSmsService;
  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ envFilePath: ['.env'], isGlobal: true }),
        BizSmsModule.forRootAsync({
          imports: [HttpModule],
          useFactory: (config: ConfigService) => ({
            accessKey: config.get('NCP_BIZ_SMS_ACCESS_KEY') ?? 'NOT_SET',
            secretKey: config.get('NCP_BIZ_SMS_SECRET_KEY') ?? 'NOT_SET',
            baseUrl: config.get('NCP_BIZ_SMS_BASE_URL') ?? 'NOT_SET',
            serviceUrl: config.get('NCP_BIZ_SMS_SERVICE_URL') ?? 'NOT_SET',
            serviceId: config.get('NCP_BIZ_SMS_SERVICE_ID') ?? 'NOT_SET',
            from: config.get('NCP_BIZ_SMS_FROM') ?? 'NOT_SET',
            timeOutMil: config.get('NCP_BIZ_SMS_TIME_OUT_MIL') ?? 10000,
          }),
          inject: [ConfigService],
        }),
      ],
    }).compile();
    service = moduleRef.get<BizSmsService>(BizSmsService);
  });

  it('TEST 발송', async () => {
    const com = 'seye';
    const num = _.random(6);
    const getValue = await service.sendCommonSMS(`[${com}] verification: ${num}`, '82', []);
    expect(E.isRight(getValue)).toBe(true);
  });
});
