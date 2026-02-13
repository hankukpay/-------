import { DynamicModule, Global, Module } from '@nestjs/common';
import { ConfigurableToastSMSModule, TOAST_SMS_MODULE_ASYNC_OPTIONS_TYPE, TOAST_SMS_MODULE_OPTIONS } from './toast-sms.module-definition';
import * as assert from 'node:assert';
import { HttpModule } from '@nestjs/axios';
import { ToastSmsService } from './toast-sms.service';

@Global()
@Module({})
export class ToastSmsModule extends ConfigurableToastSMSModule {
  static forRootAsync(options: typeof TOAST_SMS_MODULE_ASYNC_OPTIONS_TYPE): DynamicModule {
    assert(options.useFactory, 'useFactory must be defined');
    return {
      module: ToastSmsModule,
      imports: [HttpModule],
      providers: [
        {
          provide: TOAST_SMS_MODULE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        ToastSmsService,
      ],
      exports: [ToastSmsService],
    };
  }
}
