import { ConfigurableDrPaletteModule, DR_PALETTE_MODULE_ASYNC_OPTIONS_TYPE, DR_PALETTE_MODULE_OPTIONS } from './dr-plaette.module-definition';
import { DynamicModule, Global, Module } from '@nestjs/common';
import * as assert from 'node:assert';
import { HttpModule } from '@nestjs/axios';
import { DrPaletteService } from './dr-palette.service';

@Global()
@Module({})
export class DrPaletteModule extends ConfigurableDrPaletteModule {
  static forRootAsync(options: typeof DR_PALETTE_MODULE_ASYNC_OPTIONS_TYPE): DynamicModule {
    assert(options.useFactory, 'useFactory must be defined');
    return {
      module: DrPaletteModule,
      imports: [HttpModule],
      providers: [
        {
          provide: DR_PALETTE_MODULE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        DrPaletteService,
      ],
      exports: [DrPaletteService],
    };
  }
}
