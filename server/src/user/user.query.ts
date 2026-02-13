import { Inject, Injectable } from '@nestjs/common';
import * as E from 'fp-ts/Either';
import { ErrUserNotFound } from './user.error';
import { UserDomain } from './domain/user.domain';
import { UserTable } from '../schema';
import { eq } from 'drizzle-orm';
import * as O from 'fp-ts/Option';
import { DB, SEYE_DB } from '../database/database.module';

@Injectable()
export class UserQuery {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
  ) {}

  async getById(id: number): Promise<E.Either<ErrUserNotFound, UserDomain>> {
    const queryResult = await this.db.select().from(UserTable).where(eq(UserTable.id, id));
    const entity = O.fromNullable(queryResult[0]);
    if (O.isNone(entity)) {
      return E.left(new ErrUserNotFound(id.toString()));
    }
    return E.right(UserDomain.from(entity.value));
  }

  async getByEmail(email: string): Promise<E.Either<ErrUserNotFound, UserDomain>> {
    const queryResult = await this.db.select().from(UserTable).where(eq(UserTable.email, email));
    const entity = O.fromNullable(queryResult[0]);
    if (O.isNone(entity)) {
      return E.left(new ErrUserNotFound(email));
    }
    return E.right(UserDomain.from(entity.value));
  }
}
