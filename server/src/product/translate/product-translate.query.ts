import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';
import { LanguageTypeOption, ProductTranslateTable } from '../../schema';
import { and, eq, ilike, inArray, or } from 'drizzle-orm';
import { ProductTranslateDomain } from './domain/product-translate.domain';
import * as _ from 'lodash';

@Injectable()
export class ProductTranslateQuery {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
  ) {}

  async listByProductIds(productIds: number[], language?: LanguageTypeOption): Promise<ProductTranslateDomain[]> {
    const returnTargets = new Array<ProductTranslateDomain>();
    const chunked = _.chunk(productIds, 50);
    for (const list of chunked) {
      const queryResult = await this.db
        .select()
        .from(ProductTranslateTable)
        .where(and(inArray(ProductTranslateTable.productId, list), language ? eq(ProductTranslateTable.languageType, language) : undefined));
      queryResult.map((e) => returnTargets.push(ProductTranslateDomain.from(e)));
    }
    return returnTargets;
  }

  async listByWord(word?: string, language?: LanguageTypeOption): Promise<ProductTranslateDomain[]> {
    const queryResult = await this.db
      .select()
      .from(ProductTranslateTable)
      .where(
        and(
          or(ilike(ProductTranslateTable.name, `%${word}%`), ilike(ProductTranslateTable.description, `%${word}%`)),
          language ? eq(ProductTranslateTable.languageType, language) : undefined,
        ),
      );
    return queryResult.map((e) => ProductTranslateDomain.from(e));
  }
}
