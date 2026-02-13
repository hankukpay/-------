import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';
import { LanguageTypeOption, MainCategory_SubCategoryTable, MainCategoryTable, ProductTable, SubCategory_ProductTable } from '../../schema';
import { asc, eq } from 'drizzle-orm';
import * as _ from 'lodash';
import { MainCategoryDomain } from './domain/main-category.domain';
import { MainCategoryTranslateQuery } from '../translate/main-category-translate.query';

@Injectable()
export class MainCategoryQuery {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
    private readonly mainCategoryTranslateQuery: MainCategoryTranslateQuery,
  ) {}

  async list(language?: LanguageTypeOption): Promise<MainCategoryDomain[]> {
    const queryResult = await this.db
      .selectDistinct({ MainCategoryTable })
      .from(MainCategoryTable)
      .innerJoin(MainCategory_SubCategoryTable, eq(MainCategoryTable.id, MainCategory_SubCategoryTable.mainCategoryId))
      .innerJoin(SubCategory_ProductTable, eq(MainCategory_SubCategoryTable.subCategoryId, SubCategory_ProductTable.subCategoryId))
      .innerJoin(ProductTable, eq(SubCategory_ProductTable.productId, ProductTable.id))
      .where(eq(ProductTable.displayOnHomepage, true))
      .orderBy(asc(MainCategoryTable.seq));
    const translations = await this.mainCategoryTranslateQuery.listByCategoryIds(_.uniq(queryResult.map((e) => e.MainCategoryTable.id)), language);
    const grouped = _.groupBy(translations, (e) => e.mainCategoryId);
    return queryResult.map((e) => MainCategoryDomain.from(e.MainCategoryTable, grouped[e.MainCategoryTable.id] ?? []));
  }
}
