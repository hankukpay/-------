import { ApiProperty } from '@nestjs/swagger';
import { LanguageTypeEnum, LanguageTypeOption } from '../../../schema';
import { SubCategoryTranslateDomain } from '../../../sub-category/translate/domain/sub-category-translate.domain';
import { ProductSummaryModel } from './home.event-products.model';
import { SubCategoryDomain, SubCategoryProductsDomain } from '../../../sub-category/sub-category/domain/sub-category.domain';
import * as _ from 'lodash';

export class SubCategoryModel {
  @ApiProperty({ type: Number, description: 'ID' })
  id: number;

  @ApiProperty({ type: String, description: 'CODE' })
  code: string;

  @ApiProperty({ type: Number, description: 'SEQ' })
  seq: number;

  @ApiProperty({ type: () => SubCategoryTranslateModel, description: 'translations', isArray: true })
  translations: SubCategoryTranslateModel[];

  constructor(id: number, code: string, seq: number, translations: SubCategoryTranslateModel[]) {
    this.id = id;
    this.code = code;
    this.seq = seq;
    this.translations = translations;
  }

  static from(domain: SubCategoryDomain) {
    return new SubCategoryModel(
      domain.id,
      domain.code,
      domain.seq,
      domain.translations.map((e) => SubCategoryTranslateModel.from(e)),
    );
  }
}

export class SubCategoryTranslateModel {
  @ApiProperty({ type: String, description: '명', nullable: true })
  name: string | undefined;

  @ApiProperty({ type: String, description: '설명', nullable: true })
  description: string | undefined;

  @ApiProperty({ type: String, enum: LanguageTypeEnum.enumValues, description: 'language' })
  languageType: LanguageTypeOption;

  constructor(name: string | undefined, description: string | undefined, languageType: LanguageTypeOption) {
    this.name = name;
    this.description = description;
    this.languageType = languageType;
  }

  static from(domain: SubCategoryTranslateDomain): SubCategoryTranslateModel {
    return new SubCategoryTranslateModel(domain.name, domain.description, domain.languageType);
  }
}

export class HomeSubCategoryTranslateModel {
  @ApiProperty({ type: String, description: '명', nullable: true })
  name: string | undefined;

  @ApiProperty({ type: String, description: '설명', nullable: true })
  description: string | undefined;

  @ApiProperty({ type: String, enum: LanguageTypeEnum.enumValues, description: 'language' })
  languageType: LanguageTypeOption;

  constructor(name: string | undefined, description: string | undefined, languageType: LanguageTypeOption) {
    this.name = name;
    this.description = description;
    this.languageType = languageType;
  }

  static from(domain: SubCategoryTranslateDomain): HomeSubCategoryTranslateModel {
    return new HomeSubCategoryTranslateModel(domain.name, domain.description, domain.languageType);
  }
}

export class HomeSubCategoryProductsModel {
  @ApiProperty({ type: Number, description: 'ID' })
  id: number;

  @ApiProperty({ type: String, description: 'CODE' })
  code: string;

  @ApiProperty({ type: Number, description: 'SEQ' })
  seq: number;

  @ApiProperty({ type: () => HomeSubCategoryTranslateModel, description: 'translations', isArray: true })
  translations: HomeSubCategoryTranslateModel[];

  @ApiProperty({ type: () => ProductSummaryModel, isArray: true, description: 'PRODUCTS' })
  eventProducts: ProductSummaryModel[];

  constructor(id: number, code: string, seq: number, translations: HomeSubCategoryTranslateModel[], eventProducts: ProductSummaryModel[]) {
    this.id = id;
    this.code = code;
    this.seq = seq;
    this.translations = translations;
    this.eventProducts = eventProducts;
  }

  static from(domain: SubCategoryProductsDomain): HomeSubCategoryProductsModel {
    return new HomeSubCategoryProductsModel(
      domain.id,
      domain.code,
      domain.seq,
      domain.translations.map((e) => HomeSubCategoryTranslateModel.from(e)),
      _.orderBy(domain.products, [(e) => e.eventEndAt], ['desc']).map((e) => ProductSummaryModel.from(e)),
    );
  }
}
