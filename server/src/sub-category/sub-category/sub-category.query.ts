import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';
import * as E from 'fp-ts/Either';
import * as O from 'fp-ts/Option';
import * as _ from 'lodash';
import {
  LanguageTypeOption,
  MainCategory_SubCategoryTable,
  ProductEntity,
  ProductTable,
  SubCategory_ProductTable,
  SubCategoryEntity,
  SubCategoryTable,
} from '../../schema';
import { and, asc, eq, gt, isNull, or, sql } from 'drizzle-orm';
import { SubCategoryDomain, SubCategoryProductsDomain } from './domain/sub-category.domain';
import { ErrSubCategoryNotFound } from './sun-category.error';
import { SubCategoryTranslateQuery } from '../translate/sub-category-translate.query';
import { ProductSummaryDomain } from '../../product/product/domain/product.domain';

@Injectable()
export class SubCategoryQuery {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
    private readonly subCategoryTranslateQuery: SubCategoryTranslateQuery,
  ) {}

  async getById(id: number, language?: LanguageTypeOption): Promise<E.Either<ErrSubCategoryNotFound, SubCategoryDomain>> {
    const queryResult = await this.db.select().from(SubCategoryTable).where(eq(SubCategoryTable.id, id));
    const selected = O.fromNullable(queryResult[0]);
    if (O.isNone(selected)) {
      return E.left(new ErrSubCategoryNotFound('is none!'));
    }
    const translations = await this.subCategoryTranslateQuery.listByCategoryId(id, language);
    return E.right(SubCategoryDomain.from(selected.value, translations));
  }

  async getByCode(code: string): Promise<E.Either<ErrSubCategoryNotFound, SubCategoryDomain>> {
    const queryResult = await this.db.select().from(SubCategoryTable).where(eq(SubCategoryTable.code, code));
    const selected = O.fromNullable(queryResult[0]);
    if (O.isNone(selected)) {
      return E.left(new ErrSubCategoryNotFound('is none!'));
    }
    const translations = await this.subCategoryTranslateQuery.listByCategoryId(selected.value.id);
    return E.right(SubCategoryDomain.from(selected.value, translations));
  }

  async listWithProductByMainCategory(mainCategoryId: number): Promise<SubCategoryProductsDomain[]> {
    const queryResult = await this.db
      .select()
      .from(SubCategoryTable)
      .leftJoin(MainCategory_SubCategoryTable, eq(SubCategoryTable.id, MainCategory_SubCategoryTable.subCategoryId))
      .leftJoin(SubCategory_ProductTable, eq(SubCategoryTable.id, SubCategory_ProductTable.subCategoryId))
      .leftJoin(ProductTable, eq(SubCategory_ProductTable.productId, ProductTable.id))
      .where(
        and(
          mainCategoryId ? eq(MainCategory_SubCategoryTable.mainCategoryId, mainCategoryId) : undefined,
          eq(ProductTable.displayOnHomepage, true),
          or(isNull(ProductTable.eventEndAt), gt(ProductTable.eventEndAt, sql`now()`)),
        ),
      )
      .orderBy(asc(SubCategoryTable.seq));

    const result = queryResult.reduce<
      Record<
        number,
        {
          subCategory: SubCategoryEntity;
          products: ProductEntity[];
        }
      >
    >((acc, e) => {
      const subCategory = e.sub_category;
      const product = e.product;

      if (!acc[subCategory.id]) {
        acc[subCategory.id] = { subCategory, products: [] };
      }

      if (product) {
        acc[subCategory.id].products.push(product);
      }
      return acc;
    }, {});

    const keys = _.keys(result);
    const translations = await this.subCategoryTranslateQuery.listByCategoryIds(keys.map((e) => parseInt(e)));
    const grouped = _.groupBy(translations, (e) => e.subCategoryId);
    return keys.map((e) => {
      const subCategory = result[e].subCategory;
      const products = result[e].products;
      const translations = grouped[subCategory.id] ?? [];
      return SubCategoryProductsDomain.from(
        subCategory,
        translations,
        products.map((e) => ProductSummaryDomain.from(e)),
      );
    });
  }
}
