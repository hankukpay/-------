import { Test } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HttpModule } from '@nestjs/axios';
import { DrPaletteModule } from './dr-palette.module';
import { DrPaletteService } from './dr-palette.service';

describe('DrPaletteService', () => {
  let service: DrPaletteService;
  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ envFilePath: ['.env'], isGlobal: true }),
        DrPaletteModule.forRootAsync({
          imports: [HttpModule],
          useFactory: (config: ConfigService) => ({
            baseUrl: config.get('DR_PALETTE_BASE_URL') ?? 'NOT_SET',
          }),
          inject: [ConfigService],
        }),
      ],
    }).compile();
    service = moduleRef.get<DrPaletteService>(DrPaletteService);
  });
});
