import { DynamicModule, Global, Module } from '@nestjs/common';
import { BIZ_SMS_MODULE_ASYNC_OPTIONS_TYPE, BIZ_SMS_MODULE_OPTIONS, ConfigurableBizSMSModule } from './biz-sms.module-definition';
import { HttpModule } from '@nestjs/axios';
import { BizSmsService } from './biz-sms.service';
import * as assert from 'node:assert';

@Global()
@Module({})
export class BizSmsModule extends ConfigurableBizSMSModule {
  static forRootAsync(options: typeof BIZ_SMS_MODULE_ASYNC_OPTIONS_TYPE): DynamicModule {
    assert(options.useFactory, 'useFactory must be defined');
    return {
      module: BizSmsModule,
      imports: [HttpModule],
      providers: [
        {
          provide: BIZ_SMS_MODULE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        BizSmsService,
      ],
      exports: [BizSmsService],
    };
  }
}
