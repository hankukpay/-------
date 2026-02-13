import { LanguageTypeOption, MainCategoryTranslateEntity } from '../../../schema';

export class MainCategoryTranslateDomain {
  constructor(
    public mainCategoryId: number,
    public languageType: LanguageTypeOption,
    public name: string | undefined,
  ) {}

  static from(entity: MainCategoryTranslateEntity) {
    return new MainCategoryTranslateDomain(entity.mainCategoryId, entity.languageType, entity.name ?? undefined);
  }
}
