import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';
import { LanguageTypeOption, SubCategoryTranslateTable } from '../../schema';
import { and, eq, inArray } from 'drizzle-orm';
import { SubCategoryTranslateDomain } from './domain/sub-category-translate.domain';
import * as _ from 'lodash';

@Injectable()
export class SubCategoryTranslateQuery {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
  ) {}

  async listByCategoryId(subCategoryId: number, localType?: LanguageTypeOption): Promise<SubCategoryTranslateDomain[]> {
    const queryResult = await this.db
      .select()
      .from(SubCategoryTranslateTable)
      .where(
        and(
          eq(SubCategoryTranslateTable.subCategoryId, subCategoryId),
          localType ? eq(SubCategoryTranslateTable.languageType, localType) : undefined,
        ),
      );
    return queryResult.map((e) => SubCategoryTranslateDomain.from(e));
  }

  async listByCategoryIds(subCategoryId: number[], language?: LanguageTypeOption): Promise<SubCategoryTranslateDomain[]> {
    const returnTargets = new Array<SubCategoryTranslateDomain>();
    const chunked = _.chunk(subCategoryId, 50);
    for (const list of chunked) {
      const queryResult = await this.db
        .select()
        .from(SubCategoryTranslateTable)
        .where(
          and(inArray(SubCategoryTranslateTable.subCategoryId, list), language ? eq(SubCategoryTranslateTable.languageType, language) : undefined),
        );
      queryResult.map((e) => returnTargets.push(SubCategoryTranslateDomain.from(e)));
    }
    return returnTargets;
  }
}
