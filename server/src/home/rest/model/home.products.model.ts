import { ApiProperty } from '@nestjs/swagger';
import { LanguageTypeEnum, LanguageTypeOption } from '../../../schema';
import { ProductTranslateDomain } from '../../../product/translate/domain/product-translate.domain';
import { ProductDomain } from '../../../product/product/domain/product.domain';

export class ProductTranslateModel {
  @ApiProperty({ type: String, description: '명', nullable: true })
  name?: string;

  @ApiProperty({ type: String, description: '설명', nullable: true })
  description?: string;

  @ApiProperty({ type: String, enum: LanguageTypeEnum.enumValues, description: 'language' })
  languageType: LanguageTypeOption;

  constructor(name: string | undefined, description: string | undefined, languageType: LanguageTypeOption) {
    this.name = name;
    this.description = description;
    this.languageType = languageType;
  }

  static from(domain: ProductTranslateDomain): ProductTranslateModel {
    return new ProductTranslateModel(domain.name, domain.description, domain.languageType);
  }
}

export class ProductModel {
  @ApiProperty({ type: Number, description: 'ID' })
  id: number;

  @ApiProperty({ type: Number, description: 'SEQ' })
  seq: number;

  @ApiProperty({ type: Number, description: '최종 가격' })
  amount: number | undefined;

  @ApiProperty({ type: Boolean, description: '이벤트 여부' })
  isEventActive: boolean;

  @ApiProperty({ type: String, description: '시작일' })
  eventStartAt: string | undefined;

  @ApiProperty({ type: String, description: '마지막일' })
  eventEndAt: string | undefined;

  @ApiProperty({ type: Number, description: '원가 가격', nullable: true })
  originAmount?: number;

  @ApiProperty({ type: String, description: '코드' })
  code: string | undefined;

  @ApiProperty({ type: () => ProductTranslateModel, description: 'translations', isArray: true })
  translations: ProductTranslateModel[];

  constructor(
    id: number,
    seq: number,
    amount: number | undefined,
    isEventActive: boolean,
    eventStartAt: string | undefined,
    eventEndAt: string | undefined,
    originAmount: number | undefined,
    code: string | undefined,
    translations: ProductTranslateModel[],
  ) {
    this.id = id;
    this.seq = seq;
    this.amount = amount;
    this.isEventActive = isEventActive;
    this.eventStartAt = eventStartAt;
    this.eventEndAt = eventEndAt;
    this.originAmount = originAmount;
    this.code = code;
    this.translations = translations;
  }

  static from(domain: ProductDomain) {
    return new ProductModel(
      domain.id,
      domain.seq,
      domain.amount,
      domain.isEventActive,
      domain.eventStartAt ? domain.eventStartAt.toISOString() : undefined,
      domain.eventEndAt ? domain.eventEndAt.toISOString() : undefined,
      domain.originAmount,
      domain.code,
      domain.translations.map((e) => ProductTranslateModel.from(e)),
    );
  }
}
