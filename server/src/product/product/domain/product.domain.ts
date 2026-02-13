import { ProductEntity } from '../../../schema';
import { ProductTranslateDomain } from '../../translate/domain/product-translate.domain';

export class ProductDomain {
  constructor(
    public id: number,
    public seq: number,
    public amount: number | undefined,
    public isEventActive: boolean,
    public eventStartAt: Date | undefined,
    public eventEndAt: Date | undefined,
    public originAmount: number | undefined,
    public displayOnHomepage: boolean,
    public code: string | undefined,
    public translations: ProductTranslateDomain[],
  ) {}

  static from(entity: ProductEntity, translations: ProductTranslateDomain[]) {
    return new ProductDomain(
      entity.id,
      entity.seq,
      entity.amount ? parseFloat(entity.amount) : undefined,
      entity.isEventActive,
      entity.eventStartAt ?? undefined,
      entity.eventEndAt ?? undefined,
      entity.originAmount ? parseFloat(entity.originAmount) : undefined,
      entity.displayOnHomepage,
      entity.code ?? undefined,
      translations,
    );
  }
}

export class ProductSummaryDomain {
  constructor(
    public id: number,
    public seq: number,
    public amount: number | undefined,
    public isEventActive: boolean,
    public eventStartAt: Date | undefined,
    public eventEndAt: Date | undefined,
    public originAmount: number | undefined,
    public displayOnHomepage: boolean,
    public code: string | undefined,
  ) {}

  static from(entity: ProductEntity) {
    return new ProductSummaryDomain(
      entity.id,
      entity.seq,
      entity.amount ? parseFloat(entity.amount) : undefined,
      entity.isEventActive,
      entity.eventStartAt ?? undefined,
      entity.eventEndAt ?? undefined,
      entity.originAmount ? parseFloat(entity.originAmount) : undefined,
      entity.displayOnHomepage,
      entity.code ?? undefined,
    );
  }
}
