import { ConfigurableModuleBuilder } from '@nestjs/common';
import { sheets_v4 } from '@googleapis/sheets';

export const {
  ConfigurableModuleClass: ConfigurableSheetModuleClass,
  MODULE_OPTIONS_TOKEN: SHEET_MODULE_OPTIONS_TOKEN,
  ASYNC_OPTIONS_TYPE: SHEET_MODULE_ASYNC_OPTIONS_TYPE,
  OPTIONS_TYPE: SHEET_MODULE_OPTIONS_TYPE,
} = new ConfigurableModuleBuilder<GoogleSheetModuleOptions>().build();

export interface GoogleSheetModuleOptions {
  serviceAccountApiKey: string;
}

export const GOOGLE_SHEET_SERVICE = Symbol('GOOGLE_SHEET_SERVICE');

export type GoogleSheetsType = sheets_v4.Sheets;
