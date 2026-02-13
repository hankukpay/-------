import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';
import { EventTranslateTable, LanguageTypeOption } from '../../schema';
import { and, eq, inArray } from 'drizzle-orm';
import { EventTranslateDomain } from './domain/event-translate.domain';
import * as _ from 'lodash';

@Injectable()
export class EventTranslateQuery {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
  ) {}

  async listByEventId(eventId: number, language?: LanguageTypeOption): Promise<EventTranslateDomain[]> {
    const queryResult = await this.db
      .select()
      .from(EventTranslateTable)
      .where(and(eq(EventTranslateTable.eventId, eventId), language ? eq(EventTranslateTable.languageType, language) : undefined));
    return queryResult.map((e) => EventTranslateDomain.from(e));
  }

  async listByEventIds(eventId: number[], language?: LanguageTypeOption): Promise<EventTranslateDomain[]> {
    const returnTarget = new Array<EventTranslateDomain>();
    const chunked = _.chunk(eventId, 50);
    for (const ids of chunked) {
      const queryResult = await this.db
        .select()
        .from(EventTranslateTable)
        .where(and(inArray(EventTranslateTable.eventId, ids), language ? eq(EventTranslateTable.languageType, language) : undefined));
      if (queryResult.length < 1) {
        continue;
      }
      queryResult.map((e) => returnTarget.push(EventTranslateDomain.from(e)));
    }
    return returnTarget;
  }
}
