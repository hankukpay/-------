import { Test } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EmailModule } from './email.module';
import { EmailService } from './email.service';
import * as path from 'node:path';

describe('BizSsmService', () => {
  let service: EmailService;
  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ envFilePath: ['.env'], isGlobal: true }),
        EmailModule.forRootAsync({
          useFactory: (config: ConfigService) => ({
            region: 'ap-northeast-2',
            source: 'info@seyeclinic.com',
          }),
          inject: [ConfigService],
        }),
      ],
    }).compile();
    service = moduleRef.get<EmailService>(EmailService);
  });

  it('TEST 발송', async () => {
    const file = path.join(__dirname, 'appointment-complete-ko.hbs');
    // const res = await service.sendEmail({
    //   subject: 'test',
    //   html: '<h1>test</h1>',
    //   text: 'test',
    //   addresses: ['info@seyeclinic.com'],
    // });
    // if (E.isLeft(res)) {
    //   console.log(res.left);
    // }
    //
    // if (E.isRight(res)) {
    //   console.log(res.right);
    // }
  });
});
