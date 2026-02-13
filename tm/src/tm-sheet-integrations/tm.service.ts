import { Inject, Injectable } from '@nestjs/common';
import {
  GOOGLE_SHEET_SERVICE,
  GoogleSheetsType,
} from '../google-sheets/google-sheet.module-definition';
import { DR_PALETTE_DB, SEYE_PUBLIC_DB } from '../database/database-options';
import { MySql2Database, MySqlQueryResult } from 'drizzle-orm/mysql2';
import { sql } from 'drizzle-orm';
import { convertDbResponseToSheetValues } from '../util/convert-db-response-to-sheet-values';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { Timeout } from '@nestjs/schedule';
import { WebClient } from '@slack/web-api';

@Injectable()
export class TmService {
  constructor(
    @Inject(GOOGLE_SHEET_SERVICE) private readonly sheets: GoogleSheetsType,
    @Inject(SEYE_PUBLIC_DB) private readonly db: MySql2Database,
    @Inject(DR_PALETTE_DB) private readonly plttDb: PostgresJsDatabase,
    @Inject('SLACK_WEB_API') private readonly slack: WebClient,
  ) {}

  async syncTest() {
    await this.slack.chat.postMessage({
      channel: 'newbiz_mso',
      text: 'Hello world!',
    });
    const resp: MySqlQueryResult = await this.db.execute(
      sql`select * from seye_tm.db_worksheet`,
    );
    const values = convertDbResponseToSheetValues(resp[0]);

    await this.sheets.spreadsheets.values.update({
      spreadsheetId: '17YZAB8lM6eqIPQkJEI92uGUG27bzhBwztTrjBAOw_EM',
      range: 'SyncTestSheet!A1',
      valueInputOption: 'RAW',
      requestBody: {
        values,
      },
    });
  }

  @Timeout(0)
  async postgresTest() {
    const resp = await this.plttDb.execute(
      sql`select * from hospital limit 10`,
    );
    // XXX 주의할점 : postgres driver는 결과를 바로 리턴하기 때문에 resp[0]이 아닌 resp로 사용해야 함
    console.log(resp);
  }
}
