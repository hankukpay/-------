import { EventEntity } from '../../../schema';
import { EventTranslateDomain } from '../../translate/domain/event-translate.domain';
import { ProductSummaryDomain } from '../../../product/product/domain/product.domain';

export class EventDomain {
  private constructor(
    public id: number,
    public code: string,
    public seq: number,
    public translations: EventTranslateDomain[],
  ) {}

  static from(entity: EventEntity, translations: EventTranslateDomain[]) {
    return new EventDomain(entity.id, entity.code ?? '', entity.seq, translations);
  }
}

export class EventProductDomain {
  private constructor(
    public id: number,
    public code: string,
    public seq: number,
    public translations: EventTranslateDomain[],
    public products: ProductSummaryDomain[],
  ) {}

  static from(entity: EventEntity, translations: EventTranslateDomain[], products: ProductSummaryDomain[]) {
    return new EventProductDomain(entity.id, entity.code ?? '', entity.seq, translations, products);
  }
}
