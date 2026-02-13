import { LanguageTypeOption, SubCategoryTranslateEntity } from '../../../schema';

export class SubCategoryTranslateDomain {
  constructor(
    public subCategoryId: number,
    public languageType: LanguageTypeOption,
    public name: string | undefined,
    public description: string | undefined,
  ) {}

  static from(entity: SubCategoryTranslateEntity): SubCategoryTranslateDomain {
    return new SubCategoryTranslateDomain(
      entity.subCategoryId,
      entity.languageType,
      entity.name ? entity.name : undefined,
      entity.description ? entity.description : undefined,
    );
  }
}
