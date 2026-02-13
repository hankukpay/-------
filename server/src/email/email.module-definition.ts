import { ConfigurableModuleBuilder } from '@nestjs/common';
import { EmailModuleOptions } from './email.module-options';

export const {
  ConfigurableModuleClass: ConfigurableBizSESModule,
  MODULE_OPTIONS_TOKEN: BIZ_SES_MODULE_OPTIONS,
  OPTIONS_TYPE: BIZ_SES_MODULE_OPTIONS_TYPE,
  ASYNC_OPTIONS_TYPE: BIZ_SES_MODULE_ASYNC_OPTIONS_TYPE,
} = new ConfigurableModuleBuilder<EmailModuleOptions>().setClassMethodName('forRoot').build();
