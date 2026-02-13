import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';
import { Event_ProductEntity, Event_ProductTable, EventEntity, EventTable, ProductEntity, ProductTable } from '../../schema';
import { and, eq, gt, isNull, or, sql } from 'drizzle-orm';
import * as O from 'fp-ts/Option';
import * as E from 'fp-ts/Either';
import * as _ from 'lodash';
import { ErrEventNotFound } from './event.error';
import { EventProductDomain } from './domain/event.domain';
import { EventTranslateQuery } from '../translate/event-translate.query';
import { ProductSummaryDomain } from '../../product/product/domain/product.domain';

@Injectable()
export class EventQuery {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
    private readonly eventTranslateQuery: EventTranslateQuery,
  ) {}

  async getByIdWithProducts(id: number): Promise<E.Either<ErrEventNotFound, EventProductDomain>> {
    const queryResult = await this.db
      .select()
      .from(EventTable)
      .leftJoin(Event_ProductTable, eq(EventTable.id, Event_ProductTable.eventId))
      .leftJoin(ProductTable, eq(Event_ProductTable.productId, ProductTable.id))
      .where(and(eq(EventTable.id, id), eq(ProductTable.isEventActive, true)));
    const result = ConvertEventProductsEntities(queryResult);
    const entity = O.fromNullable(result[id]);
    if (O.isNone(entity)) {
      return E.left(new ErrEventNotFound('event is none!'));
    }
    const translations = await this.eventTranslateQuery.listByEventId(id);
    return E.right(
      EventProductDomain.from(
        entity.value.event,
        translations,
        entity.value.products.map((e) => ProductSummaryDomain.from(e)),
      ),
    );
  }

  async getByCodeWithProducts(code: string): Promise<E.Either<ErrEventNotFound, EventProductDomain>> {
    const queryResult = await this.db
      .select()
      .from(EventTable)
      .leftJoin(Event_ProductTable, eq(EventTable.id, Event_ProductTable.eventId))
      .leftJoin(ProductTable, eq(Event_ProductTable.productId, ProductTable.id))
      .where(and(eq(EventTable.code, code), eq(ProductTable.isEventActive, true)));
    const result = ConvertEventProductsEntities(queryResult);
    const entity = Object.values(result).find((value) => value.event.code === code);
    if (!entity) {
      return E.left(new ErrEventNotFound('event is none!'));
    }
    const translations = await this.eventTranslateQuery.listByEventId(entity.event.id);
    return E.right(
      EventProductDomain.from(
        entity.event,
        translations,
        entity.products.map((e) => ProductSummaryDomain.from(e)),
      ),
    );
  }

  async listOnGoing(): Promise<EventProductDomain[]> {
    const queryResult = await this.db
      .select()
      .from(EventTable)
      .leftJoin(Event_ProductTable, eq(EventTable.id, Event_ProductTable.eventId))
      .leftJoin(ProductTable, eq(Event_ProductTable.productId, ProductTable.id))
      .where(
        and(
          or(isNull(ProductTable.eventEndAt), gt(ProductTable.eventEndAt, sql`now()`)),
          eq(ProductTable.isEventActive, true),
          eq(ProductTable.displayOnHomepage, true),
        ),
      );

    const result = ConvertEventProductsEntities(queryResult);

    const keys = _.keys(result);
    const translations = await this.eventTranslateQuery.listByEventIds(keys.map((e) => parseInt(e)));
    const grouped = _.groupBy(translations, (e) => e.eventId);
    return keys.map((e) => {
      const entity = result[parseInt(e)];
      return EventProductDomain.from(
        entity.event,
        grouped[entity.event.id] ?? [],
        entity.products.map((p) => ProductSummaryDomain.from(p)),
      );
    });
  }
}

const ConvertEventProductsEntities = (
  queryResult: {
    event: EventEntity;
    event_product: Event_ProductEntity | null;
    product: ProductEntity | null;
  }[],
): Record<number, { event: EventEntity; products: ProductEntity[] }> => {
  return queryResult.reduce<Record<number, { event: EventEntity; products: ProductEntity[] }>>((acc, cur) => {
    const event = cur.event;
    const product = cur.product;
    if (!acc[event.id]) {
      acc[event.id] = { event, products: [] };
    }
    if (product) {
      acc[event.id].products.push(product);
    }
    return acc;
  }, {});
};
