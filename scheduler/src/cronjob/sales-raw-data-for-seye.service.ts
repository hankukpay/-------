import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { DBT_POSTGRES_DB, DR_PALETTE_DB } from '../database/database-options';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import {
  GOOGLE_SHEET_SERVICE,
  GoogleSheetsType,
} from '../google-sheets/google-sheet.module-definition';
import { ConfigService, ConfigType } from '@nestjs/config';
import configuration from '../config/configuration';
import { Cron } from '@nestjs/schedule';
import { seyePatientQuery } from './queries/seye-patient-query';
import { convertDbResponseToSheetValues } from '../util/convert-db-response-to-sheet-values';
import { seyePaymentQuery } from './queries/seye-payment-query';
import { seyeOrderAndTicketPurchaseCombinedQuery } from './queries/seye-order-query';
import { seyePrepaymentQuery } from './queries/seye-prepayment-query';

const salesRawDataForSeyeSheetId =
  '1bLw2ot-hjfm7GJyw0rw1H5J4euZNgm-6lj3JJWhCpZU';

@Injectable()
export class SalesRawDataForSeyeService implements OnApplicationBootstrap {
  private readonly enableSalesRawDataForSeyeJob: boolean;
  private readonly spreadsheetId: string;

  constructor(
    @Inject(DR_PALETTE_DB) private readonly plttDb: PostgresJsDatabase,
    @Inject(GOOGLE_SHEET_SERVICE) private readonly sheets: GoogleSheetsType,
    @Inject(DBT_POSTGRES_DB) private readonly dbtDb: PostgresJsDatabase,
    @Inject()
    private readonly config: ConfigService<ConfigType<typeof configuration>>,
  ) {
    this.enableSalesRawDataForSeyeJob = this.config.getOrThrow(
      'cronjob.salesRawDataForSeyeJob',
      { infer: true },
    );
    if (
      this.config.getOrThrow('google.spreadsheets.useDevGoogleSheet', {
        infer: true,
      })
    ) {
      this.spreadsheetId = this.config.getOrThrow(
        'google.spreadsheets.devGoogleSheetId',
        {
          infer: true,
        },
      );
    } else {
      this.spreadsheetId = salesRawDataForSeyeSheetId;
    }
  }

  async onApplicationBootstrap() {
    await this.syncSalesRawDataForSeyeToGoogleSheet();
  }

  @Cron('5-59/10 7-23 * * *', { timeZone: 'Asia/Seoul' })
  private async syncSalesRawDataForSeyeToGoogleSheet() {
    if (!this.enableSalesRawDataForSeyeJob) {
      return;
    }
    console.log('Syncing sales raw data for seye to Google Sheet...');

    await this.syncPatientData();
    console.log('Patient data synced.');
    await this.syncPaymentData();
    console.log('Payment data synced.');
    await this.syncOrderData();
    console.log('Order data synced.');
    await this.syncPrepaymentData();
    console.log('Prepayment data synced.');

    console.log('Sales raw data for seye synced.');
  }

  private async syncPatientData() {
    const resp = await this.plttDb.execute(seyePatientQuery);
    if (resp.length === 0) {
      console.log('No patient data found.');
      return;
    }
    console.log('Updating patient data to Google Sheet...');
    const values = convertDbResponseToSheetValues(resp, ['상세주소']);
    await this.sheets.spreadsheets.values.update({
      spreadsheetId: this.spreadsheetId,
      range: '환자!A1',
      valueInputOption: 'RAW',
      requestBody: {
        values,
      },
    });
    console.log('Patient data updated to Google Sheet.');
  }

  private async syncPaymentData() {
    const resp = await this.dbtDb.execute(seyePaymentQuery);
    if (resp.length === 0) {
      console.log('No payment data found.');
      return;
    }
    console.log('Updating payment data to Google Sheet...');
    const values = convertDbResponseToSheetValues(resp);
    await this.sheets.spreadsheets.values.update({
      spreadsheetId: this.spreadsheetId,
      range: '접수통계!A1',
      valueInputOption: 'RAW',
      requestBody: {
        values,
      },
    });
    console.log('Payment data updated to Google Sheet.');
  }

  private async syncOrderData() {
    const resp = await this.dbtDb.execute(
      seyeOrderAndTicketPurchaseCombinedQuery,
    );
    if (resp.length === 0) {
      console.log('No order data found.');
      return;
    }
    console.log('Updating order data to Google Sheet...');
    const values = convertDbResponseToSheetValues(resp);
    await this.sheets.spreadsheets.values.update({
      spreadsheetId: this.spreadsheetId,
      range: '처방!A1',
      valueInputOption: 'RAW',
      requestBody: {
        values,
      },
    });
    console.log('Order data updated to Google Sheet.');
  }

  private async syncPrepaymentData() {
    const resp = await this.plttDb.execute(seyePrepaymentQuery);
    if (resp.length === 0) {
      console.log('No prepayment data found.');
      return;
    }
    console.log('Updating prepayment data to Google Sheet...');
    const values = convertDbResponseToSheetValues(resp);
    await this.sheets.spreadsheets.values.update({
      spreadsheetId: this.spreadsheetId,
      range: '선납금!A1',
      valueInputOption: 'RAW',
      requestBody: {
        values,
      },
    });
    console.log('Prepayment data updated to Google Sheet.');
  }
}
