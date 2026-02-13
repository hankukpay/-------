import { LanguageTypeOption, ProductTranslateEntity } from '../../../schema';

export class ProductTranslateDomain {
  constructor(
    public productId: number,
    public languageType: LanguageTypeOption,
    public name: string | undefined,
    public description: string | undefined,
  ) {}

  static from(entity: ProductTranslateEntity) {
    return new ProductTranslateDomain(entity.productId, entity.languageType, entity.name ?? undefined, entity.description ?? undefined);
  }
}
