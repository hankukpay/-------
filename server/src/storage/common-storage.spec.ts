import { Test } from '@nestjs/testing';
import { CommonStorageModule } from './common-storage.module';
import { CommonStorageService } from './common-storage.service';
import { ConfigModule, ConfigService } from '@nestjs/config';

describe('CommonStorageService', () => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  let commonStorageService: CommonStorageService;
  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ envFilePath: ['.env'], isGlobal: true }),
        CommonStorageModule.forRootAsync({
          useFactory: (config: ConfigService) => ({
            region: 'ap-northeast-2',
            endpoint: 'https://s3.ap-northeast-2.amazonaws.com',
            env: config.get('ENVIRONMENT') ?? 'local',
          }),
          inject: [ConfigService],
        }),
      ],
    }).compile();
    commonStorageService = moduleRef.get<CommonStorageService>(CommonStorageService);
  });

  it('FILE PUT', async () => {});
});
