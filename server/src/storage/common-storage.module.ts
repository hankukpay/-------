import { DynamicModule, Global, Module } from '@nestjs/common';
import {
  COMMON_STORAGE_MODULE_ASYNC_OPTIONS_TYPE,
  COMMON_STORAGE_MODULE_OPTIONS,
  ConfigurableCommonStorageModule,
} from './common-storage.module-definition';
import { CommonStorageService } from './common-storage.service';
import * as assert from 'node:assert';

@Global()
@Module({})
export class CommonStorageModule extends ConfigurableCommonStorageModule {
  static forRootAsync(options: typeof COMMON_STORAGE_MODULE_ASYNC_OPTIONS_TYPE): DynamicModule {
    assert(options.useFactory, 'useFactory must be defined');
    return {
      module: CommonStorageModule,
      providers: [
        {
          provide: COMMON_STORAGE_MODULE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        CommonStorageService,
      ],
      exports: [CommonStorageService],
    };
  }
}
