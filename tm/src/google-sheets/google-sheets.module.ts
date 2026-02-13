import { Global, Module } from '@nestjs/common';
import {
  ConfigurableSheetModuleClass,
  GOOGLE_SHEET_SERVICE,
  GoogleSheetModuleOptions,
  SHEET_MODULE_OPTIONS_TOKEN,
} from './google-sheet.module-definition';
import { sheets } from '@googleapis/sheets';
import { GoogleAuth } from 'google-auth-library';

@Global()
@Module({
  providers: [
    {
      provide: GOOGLE_SHEET_SERVICE,
      inject: [SHEET_MODULE_OPTIONS_TOKEN],
      useFactory: (options: GoogleSheetModuleOptions) => {
        const decodedCredentials = JSON.parse(
          Buffer.from(options.serviceAccountApiKey, 'base64').toString('utf-8'),
        );
        const auth = new GoogleAuth({
          credentials: decodedCredentials,
          scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });
        return sheets({
          version: 'v4',
          auth,
        });
      },
    },
  ],
  exports: [GOOGLE_SHEET_SERVICE],
})
export class GoogleSheetsModule extends ConfigurableSheetModuleClass {}
