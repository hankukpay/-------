import { ApiProperty } from '@nestjs/swagger';
import { MainCategoryDomain } from '../../../main-category/main-category/domain/main-category.domain';
import { LanguageTypeEnum, LanguageTypeOption } from '../../../schema';
import { MainCategoryTranslateDomain } from '../../../main-category/translate/domain/main-category-translate.domain';

export class MainCategoryModel {
  @ApiProperty({ type: Number, description: 'ID' })
  id: number;

  @ApiProperty({ type: Number, description: 'seq', default: 0 })
  seq: number;

  @ApiProperty({ type: () => MainCategoryTranslateModel, description: 'translations', isArray: true })
  translations: MainCategoryTranslateModel[];

  constructor(id: number, seq: number, translations: MainCategoryTranslateModel[]) {
    this.id = id;
    this.seq = seq;
    this.translations = translations;
  }

  static from(domain: MainCategoryDomain) {
    return new MainCategoryModel(
      domain.id,
      domain.seq,
      domain.translations.map((e) => MainCategoryTranslateModel.from(e)),
    );
  }
}

export class MainCategoryTranslateModel {
  @ApiProperty({ type: String, description: '명', nullable: true })
  name?: string;

  @ApiProperty({ type: String, enum: LanguageTypeEnum.enumValues, description: 'language' })
  languageType: LanguageTypeOption;

  constructor(name: string | undefined, languageType: LanguageTypeOption) {
    this.name = name;
    this.languageType = languageType;
  }

  static from(domain: MainCategoryTranslateDomain): MainCategoryTranslateModel {
    return new MainCategoryTranslateModel(domain.name, domain.languageType);
  }
}
