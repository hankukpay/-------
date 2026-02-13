import { ApiProperty } from '@nestjs/swagger';
import { EventProductDomain } from '../../../event/event/domain/event.domain';
import { EventTranslateModel } from '../../../event/rest/model/event.model';
import { ProductSummaryDomain } from '../../../product/product/domain/product.domain';
import * as _ from 'lodash';

export class ProductSummaryModel {
  @ApiProperty({ type: Number, description: 'ID' })
  id: number;

  @ApiProperty({ type: Number, description: 'SEQ' })
  seq: number;

  @ApiProperty({ type: Number, description: '가격' })
  amount: number | undefined;

  @ApiProperty({ type: Boolean, description: '이벤트 여부' })
  isEventActive: boolean;

  @ApiProperty({ type: String, description: '시작일' })
  eventStartAt: string | undefined;

  @ApiProperty({ type: String, description: '마지막일' })
  eventEndAt: string | undefined;

  @ApiProperty({ type: Number, description: 'event 가격', nullable: true })
  eventAmount?: number;

  constructor(
    id: number,
    seq: number,
    amount: number | undefined,
    isEventActive: boolean,
    eventStartAt: string | undefined,
    eventEndAt: string | undefined,
    eventAmount: number | undefined,
  ) {
    this.id = id;
    this.seq = seq;
    this.amount = amount;
    this.isEventActive = isEventActive;
    this.eventStartAt = eventStartAt;
    this.eventEndAt = eventEndAt;
    this.eventAmount = eventAmount;
  }

  static from(domain: ProductSummaryDomain): ProductSummaryModel {
    return new ProductSummaryModel(
      domain.id,
      domain.seq,
      domain.amount,
      domain.isEventActive,
      domain.eventStartAt ? domain.eventStartAt.toISOString() : undefined,
      domain.eventEndAt ? domain.eventEndAt.toISOString() : undefined,
      domain.originAmount,
    );
  }
}

export class HomeEventProductsModel {
  @ApiProperty({ type: Number, description: 'ID' })
  id: number;

  @ApiProperty({ type: String, description: 'CODE' })
  code: string;

  @ApiProperty({ type: Number, description: 'SEQ' })
  seq: number;

  @ApiProperty({ type: () => EventTranslateModel, isArray: true, description: 'TRANSLATIONS' })
  translations: EventTranslateModel[];

  @ApiProperty({ type: () => ProductSummaryModel, isArray: true, description: 'PRODUCTS' })
  products: ProductSummaryModel[];

  private constructor(id: number, code: string, seq: number, translations: EventTranslateModel[], products: ProductSummaryModel[]) {
    this.id = id;
    this.code = code;
    this.seq = seq;
    this.translations = translations;
    this.products = products;
  }

  static from(domain: EventProductDomain) {
    return new HomeEventProductsModel(
      domain.id,
      domain.code,
      domain.seq,
      domain.translations.map((e) => EventTranslateModel.from(e)),
      _.orderBy(
        domain.products.map((e) => ProductSummaryModel.from(e)),
        [(e) => e.eventStartAt],
        ['desc'],
      ),
    );
  }
}
