import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../database/database.module';
import { SEYEPayload, TokenDomain } from './domain/token.domain';
import * as E from 'fp-ts/Either';
import { ErrTokenNotFound } from './token.error';
import { TokenTable } from '../schema';
import { and, eq } from 'drizzle-orm';
import * as O from 'fp-ts/Option';

@Injectable()
export class TokenQuery {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
  ) {}

  async getValidByPayload(payload: SEYEPayload): Promise<E.Either<ErrTokenNotFound, TokenDomain>> {
    const queryResult = await this.db
      .select()
      .from(TokenTable)
      .where(
        and(
          eq(TokenTable.userId, payload.sub),
          eq(TokenTable.status, 'ACTIVE'),
          eq(TokenTable.jti, payload.jti),
          eq(TokenTable.subjectType, payload.subjectType),
        ),
      );
    const entity = O.fromNullable(queryResult[0]);
    if (O.isNone(entity)) {
      return E.left(new ErrTokenNotFound(JSON.stringify(payload)));
    }
    return E.right(TokenDomain.from(entity.value));
  }
}
