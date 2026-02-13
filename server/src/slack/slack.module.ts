import { DynamicModule, Global, Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { SlackService } from './slack.service';
import * as assert from 'node:assert';
import { ConfigurableSlackModule, SLACK_MODULE_ASYNC_OPTIONS_TYPE, SLACK_MODULE_OPTIONS } from './slack.module-definition';

@Global()
@Module({})
export class SlackModule extends ConfigurableSlackModule {
  static forRootAsync(options: typeof SLACK_MODULE_ASYNC_OPTIONS_TYPE): DynamicModule {
    assert(options.useFactory, 'useFactory must be defined');
    return {
      module: SlackModule,
      imports: [HttpModule],
      providers: [
        {
          provide: SLACK_MODULE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        SlackService,
      ],
      exports: [SlackService],
    };
  }
}
