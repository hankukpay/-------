import { ConfigurableModuleBuilder } from '@nestjs/common';
import { DrPaletteModuleOptions } from './dr-palette.module-options';

export const {
  ConfigurableModuleClass: ConfigurableDrPaletteModule,
  MODULE_OPTIONS_TOKEN: DR_PALETTE_MODULE_OPTIONS,
  OPTIONS_TYPE: DR_PALETTE_MODULE_OPTIONS_TYPE,
  ASYNC_OPTIONS_TYPE: DR_PALETTE_MODULE_ASYNC_OPTIONS_TYPE,
} = new ConfigurableModuleBuilder<DrPaletteModuleOptions>().setClassMethodName('forRoot').build();
