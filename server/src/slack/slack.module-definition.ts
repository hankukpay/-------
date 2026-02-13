import { ConfigurableModuleBuilder } from '@nestjs/common';
import { SlackModuleOptions } from './slack.module-options';

export const {
  ConfigurableModuleClass: ConfigurableSlackModule,
  MODULE_OPTIONS_TOKEN: SLACK_MODULE_OPTIONS,
  OPTIONS_TYPE: SLACK_MODULE_OPTIONS_TYPE,
  ASYNC_OPTIONS_TYPE: SLACK_MODULE_ASYNC_OPTIONS_TYPE,
} = new ConfigurableModuleBuilder<SlackModuleOptions>().setClassMethodName('forRoot').build();
