import { SubCategoryEntity } from '../../../schema';
import { SubCategoryTranslateDomain } from '../../translate/domain/sub-category-translate.domain';
import { ProductSummaryDomain } from '../../../product/product/domain/product.domain';

export class SubCategoryDomain {
  constructor(
    public id: number,
    public seq: number,
    public code: string,
    public translations: SubCategoryTranslateDomain[],
  ) {}

  static from(entity: SubCategoryEntity, translations: SubCategoryTranslateDomain[]) {
    return new SubCategoryDomain(entity.id, entity.seq, entity.code ?? '', translations);
  }
}

export class SubCategoryProductsDomain {
  constructor(
    public id: number,
    public seq: number,
    public code: string,
    public translations: SubCategoryTranslateDomain[],
    public products: ProductSummaryDomain[],
  ) {}

  static from(entity: SubCategoryEntity, translations: SubCategoryTranslateDomain[], products: ProductSummaryDomain[]) {
    return new SubCategoryProductsDomain(entity.id, entity.seq, entity.code ?? '', translations, products);
  }
}
