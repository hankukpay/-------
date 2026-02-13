import { ConfigurableModuleBuilder } from '@nestjs/common';
import { CommonStorageModuleOptions } from './common-storage.module-options';

export const {
  ConfigurableModuleClass: ConfigurableCommonStorageModule,
  MODULE_OPTIONS_TOKEN: COMMON_STORAGE_MODULE_OPTIONS,
  OPTIONS_TYPE: COMMON_STORAGE_MODULE_OPTIONS_TYPE,
  ASYNC_OPTIONS_TYPE: COMMON_STORAGE_MODULE_ASYNC_OPTIONS_TYPE,
} = new ConfigurableModuleBuilder<CommonStorageModuleOptions>().setClassMethodName('forRoot').build();
