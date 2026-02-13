import { Test } from '@nestjs/testing';
import * as E from 'fp-ts/Either';
import { HttpModule } from '@nestjs/axios';
import { SlackModule } from './slack.module';
import { SlackService } from './slack.service';

describe('SlackService', () => {
  let service: SlackService;
  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        SlackModule.forRootAsync({
          imports: [HttpModule],
          useFactory: () => ({
            timeout: 10000,
          }),
        }),
      ],
    }).compile();
    service = moduleRef.get<SlackService>(SlackService);
  });

  it('TEST 발송', async () => {
    const getValue = await service.send({
      webhookUrl: 'https://hooks.slack.com/services/REDACTED/REDACTED/REDACTED',
      title: '?�스??,
      body: `?�스??,
    });
    expect(E.isRight(getValue)).toBe(true);
  });
});
