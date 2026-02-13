import { DynamicModule, Global, Module } from '@nestjs/common';
import * as assert from 'node:assert';
import { BIZ_SES_MODULE_ASYNC_OPTIONS_TYPE, BIZ_SES_MODULE_OPTIONS, ConfigurableBizSESModule } from './email.module-definition';
import { EmailService } from './email.service';

@Global()
@Module({})
export class EmailModule extends ConfigurableBizSESModule {
  static forRootAsync(options: typeof BIZ_SES_MODULE_ASYNC_OPTIONS_TYPE): DynamicModule {
    assert(options.useFactory, 'useFactory must be defined');
    return {
      module: EmailModule,
      providers: [
        {
          provide: BIZ_SES_MODULE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        EmailService,
      ],
      exports: [EmailService],
    };
  }
}
