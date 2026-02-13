import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';
import { LanguageTypeOption, MainCategoryTranslateTable } from '../../schema';
import { and, eq, inArray } from 'drizzle-orm';
import { MainCategoryTranslateDomain } from './domain/main-category-translate.domain';
import * as _ from 'lodash';

@Injectable()
export class MainCategoryTranslateQuery {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
  ) {}

  async listByCategoryIds(mainCategoryIds: number[], localType?: LanguageTypeOption): Promise<MainCategoryTranslateDomain[]> {
    const returnTargets = new Array<MainCategoryTranslateDomain>();
    const chunked = _.chunk(mainCategoryIds, 50);
    for (const list of chunked) {
      const queryResult = await this.db
        .select()
        .from(MainCategoryTranslateTable)
        .where(
          and(
            inArray(MainCategoryTranslateTable.mainCategoryId, list),
            localType ? eq(MainCategoryTranslateTable.languageType, localType) : undefined,
          ),
        );
      queryResult.map((e) => returnTargets.push(MainCategoryTranslateDomain.from(e)));
    }
    return returnTargets;
  }
}
