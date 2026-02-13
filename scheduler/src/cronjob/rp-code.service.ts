import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { SEYE_DB } from '../database/database-options';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { Cron } from '@nestjs/schedule';
import {
  GOOGLE_SHEET_SERVICE,
  GoogleSheetsType,
} from '../google-sheets/google-sheet.module-definition';
import { sql } from 'drizzle-orm';
import { cleanGoogleSheetData } from '../util/clean-google-sheet-data';
import { ConfigService, ConfigType } from '@nestjs/config';
import configuration from '../config/configuration';

const influencerAndPartnersSheetId =
  '1LzZBJ4toi7w4l9QpGmaWJ_87LrO102VhqGAeSmOpwxA';

@Injectable()
export class RpCodeService implements OnApplicationBootstrap {
  private readonly enableInfluencerAndPartnersDataToDb: boolean;
  private readonly spreadsheetId: string;

  constructor(
    @Inject(SEYE_DB) private readonly seyeDb: PostgresJsDatabase,
    @Inject(GOOGLE_SHEET_SERVICE) private readonly sheets: GoogleSheetsType,
    @Inject()
    private readonly config: ConfigService<ConfigType<typeof configuration>>,
  ) {
    this.enableInfluencerAndPartnersDataToDb = this.config.getOrThrow(
      'cronjob.influencerAndPartnersDataToDb',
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
      this.spreadsheetId = influencerAndPartnersSheetId;
    }
  }

  async onApplicationBootstrap() {
    await this.refreshInfluencerAndPartnersExternalData();
  }

  @Cron('5-59/10 7-23 * * *', { timeZone: 'Asia/Seoul' })
  private async refreshInfluencerAndPartnersExternalData() {
    if (!this.enableInfluencerAndPartnersDataToDb) {
      return;
    }
    console.log('Refreshing influencer and partners external data...');
    const rpList = await this.sheets.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId,
      range: '리스트!B2:F',
    });
    const cleaned = cleanGoogleSheetData(
      rpList.data.values?.filter((row) => row[0] && row[1] && row[3]) ?? [],
    );
    if (cleaned.length === 0) {
      return;
    }

    await this.seyeDb.execute(
      sql`
        INSERT INTO external_data.influencer_and_partners (no, type, name, code, description, meta, created_at, updated_at) VALUES 
          ${sql.join(
            cleaned.map(
              (row) =>
                sql`(${row[0]}, ${row[1]}, ${row[2]}, ${row[3]}, ${row[4]}, NULL, now(), now())`,
            ),
            sql`, `,
          )}
        ON CONFLICT (code) DO UPDATE SET
          no = EXCLUDED.no,
          type = EXCLUDED.type,
          name = EXCLUDED.name,
          description = EXCLUDED.description,
          updated_at = now();
    `,
    );
    await this.seyeDb.execute(
      sql`
          DELETE
          FROM external_data.influencer_and_partners
          WHERE code NOT IN ${cleaned.map((row) => sql`${row[3]}`)};
      `,
    );
    console.log('Influencer and partners external data refreshed.');
  }
}
