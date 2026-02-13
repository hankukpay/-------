import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';
import * as _ from 'lodash';
import { and, asc, eq, gt, inArray, isNull, or, sql } from 'drizzle-orm';
import { ProductDomain } from './domain/product.domain';
import { Event_ProductTable, EventTable, LanguageTypeOption, ProductTable, SubCategory_ProductTable, SubCategoryTable } from '../../schema';
import { ProductTranslateQuery } from '../translate/product-translate.query';

@Injectable()
export class ProductQuery {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
    private readonly productTranslateQuery: ProductTranslateQuery,
  ) {}

  async listByIds(productIds: number[], language?: LanguageTypeOption): Promise<ProductDomain[]> {
    const returnTarget = new Array<ProductDomain>();
    const chunked = _.chunk(productIds, 50);
    for (const ids of chunked) {
      const translates = await this.productTranslateQuery.listByProductIds(ids, language);
      const queryResult = await this.db
        .select()
        .from(ProductTable)
        .where(
          and(
            inArray(ProductTable.id, ids),
            eq(ProductTable.displayOnHomepage, true),
            or(isNull(ProductTable.eventEndAt), gt(ProductTable.eventEndAt, sql`now()`)),
          ),
        );
      if (queryResult.length < 1) {
        continue;
      }
      const grouped = _.groupBy(translates, (e) => e.productId);

      for (const product of queryResult) {
        returnTarget.push(ProductDomain.from(product, grouped[product.id] ?? []));
      }
    }
    return returnTarget;
  }

  async listByWord(word?: string, language?: LanguageTypeOption): Promise<ProductDomain[]> {
    const translates = await this.productTranslateQuery.listByWord(word, language);
    const productIds = _.uniq(translates.map((e) => e.productId));
    return await this.listByIds(productIds, language);
  }

  async listByEventId(eventId: number): Promise<ProductDomain[]> {
    const queryResult = await this.db
      .select()
      .from(ProductTable)
      .leftJoin(Event_ProductTable, eq(ProductTable.id, Event_ProductTable.productId))
      .where(
        and(
          eq(Event_ProductTable.eventId, eventId),
          eq(ProductTable.isEventActive, true),
          eq(ProductTable.displayOnHomepage, true),
          or(isNull(ProductTable.eventEndAt), gt(ProductTable.eventEndAt, sql`now()`)),
        ),
      );

    const productIds = queryResult.map((item) => item.product.id);
    const translations = await this.productTranslateQuery.listByProductIds(productIds);
    const grouped = _.groupBy(translations, (e) => e.productId);

    return queryResult.map((item) => {
      return ProductDomain.from(item.product, grouped[item.product.id] ?? []);
    });
  }

  async listByEventCode(eventCode: string): Promise<ProductDomain[]> {
    const queryResult = await this.db
      .select()
      .from(ProductTable)
      .leftJoin(Event_ProductTable, eq(ProductTable.id, Event_ProductTable.productId))
      .leftJoin(EventTable, eq(Event_ProductTable.eventId, EventTable.id))
      .where(
        and(
          eq(EventTable.code, eventCode),
          eq(ProductTable.isEventActive, true),
          eq(ProductTable.displayOnHomepage, true),
          or(isNull(ProductTable.eventEndAt), gt(ProductTable.eventEndAt, sql`now()`)),
        ),
      );

    const productIds = queryResult.map((item) => item.product.id);
    const translations = await this.productTranslateQuery.listByProductIds(productIds);
    const grouped = _.groupBy(translations, (e) => e.productId);

    return queryResult.map((item) => {
      return ProductDomain.from(item.product, grouped[item.product.id] ?? []);
    });
  }

  async listBySubCategory(subCategoryId: number): Promise<ProductDomain[]> {
    const queryResult = await this.db
      .select()
      .from(ProductTable)
      .leftJoin(SubCategory_ProductTable, eq(ProductTable.id, SubCategory_ProductTable.productId))
      .where(
        and(
          subCategoryId ? eq(SubCategory_ProductTable.subCategoryId, subCategoryId) : undefined,
          eq(ProductTable.displayOnHomepage, true),
          or(isNull(ProductTable.eventEndAt), gt(ProductTable.eventEndAt, sql`now()`)),
        ),
      )
      .orderBy(asc(ProductTable.seq));

    const productIds = queryResult.map((item) => item.product.id);
    const translations = await this.productTranslateQuery.listByProductIds(productIds);
    const grouped = _.groupBy(translations, (e) => e.productId);

    return queryResult.map((item) => {
      return ProductDomain.from(item.product, grouped[item.product.id] ?? []);
    });
  }

  async listBySubCategoryCode(subCategoryCode: string): Promise<ProductDomain[]> {
    const queryResult = await this.db
      .select()
      .from(ProductTable)
      .leftJoin(SubCategory_ProductTable, eq(ProductTable.id, SubCategory_ProductTable.productId))
      .leftJoin(SubCategoryTable, eq(SubCategory_ProductTable.subCategoryId, SubCategoryTable.id))
      .where(
        and(
          subCategoryCode ? eq(SubCategoryTable.code, subCategoryCode) : undefined,
          eq(ProductTable.displayOnHomepage, true),
          or(isNull(ProductTable.eventEndAt), gt(ProductTable.eventEndAt, sql`now()`)),
        ),
      )
      .orderBy(asc(ProductTable.seq));

    const productIds = queryResult.map((item) => item.product.id);
    const translations = await this.productTranslateQuery.listByProductIds(productIds);
    const grouped = _.groupBy(translations, (e) => e.productId);

    return queryResult.map((item) => {
      return ProductDomain.from(item.product, grouped[item.product.id] ?? []);
    });
  }

  async listHotDeal(): Promise<ProductDomain[]> {
    const queryResult = await this.db
      .select()
      .from(ProductTable)
      .where(
        and(
          eq(ProductTable.isEventActive, true),
          eq(ProductTable.displayOnHomepage, true),
          or(isNull(ProductTable.eventEndAt), gt(ProductTable.eventEndAt, sql`now()`)),
        ),
      )
      .orderBy(asc(ProductTable.seq));

    const productIds = queryResult.map((product) => product.id);
    const translations = await this.productTranslateQuery.listByProductIds(productIds);
    const grouped = _.groupBy(translations, (e) => e.productId);

    return queryResult.map((product) => {
      return ProductDomain.from(product, grouped[product.id] ?? []);
    });
  }

  async listByCodes(productCodes: string[]) {
    const returnTarget = new Array<ProductDomain>();
    const chunked = _.chunk(productCodes, 50);
    for (const codes of chunked) {
      const queryResult = await this.db
        .select()
        .from(ProductTable)
        .where(and(inArray(ProductTable.code, codes), eq(ProductTable.displayOnHomepage, true)));

      if (queryResult.length < 1) {
        continue;
      }

      const productIds = queryResult.map((product) => product.id);
      const translations = await this.productTranslateQuery.listByProductIds(productIds);
      const grouped = _.groupBy(translations, (e) => e.productId);

      for (const product of queryResult) {
        returnTarget.push(ProductDomain.from(product, grouped[product.id] ?? []));
      }
    }
    return returnTarget;
  }
}
