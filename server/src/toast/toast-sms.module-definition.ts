import { ConfigurableModuleBuilder } from '@nestjs/common';
import { ToastSmsModuleOptions } from './toast-sms.module-options';

export const {
  ConfigurableModuleClass: ConfigurableToastSMSModule,
  MODULE_OPTIONS_TOKEN: TOAST_SMS_MODULE_OPTIONS,
  OPTIONS_TYPE: TOAST_SMS_MODULE_OPTIONS_TYPE,
  ASYNC_OPTIONS_TYPE: TOAST_SMS_MODULE_ASYNC_OPTIONS_TYPE,
} = new ConfigurableModuleBuilder<ToastSmsModuleOptions>().setClassMethodName('forRoot').build();
