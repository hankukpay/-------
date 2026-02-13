import { ConfigurableModuleBuilder } from '@nestjs/common';
import { BizSmsModuleOptions } from './biz-sms.module-options';

export const {
  ConfigurableModuleClass: ConfigurableBizSMSModule,
  MODULE_OPTIONS_TOKEN: BIZ_SMS_MODULE_OPTIONS,
  OPTIONS_TYPE: BIZ_SMS_MODULE_OPTIONS_TYPE,
  ASYNC_OPTIONS_TYPE: BIZ_SMS_MODULE_ASYNC_OPTIONS_TYPE,
} = new ConfigurableModuleBuilder<BizSmsModuleOptions>().setClassMethodName('forRoot').build();
