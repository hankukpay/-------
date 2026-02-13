import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../database/database.module';
import * as E from 'fp-ts/Either';
import { ErrUserCreated } from './user.error';
import { UserDomain } from './domain/user.domain';
import { NewUserEntity, UserTable } from '../schema';
import * as O from 'fp-ts/Option';
import { UserQuery } from './user.query';

@Injectable()
export class UserCommand {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
    private readonly userQuery: UserQuery,
  ) {}

  async createUser(args: { email: string; name: string; password: string; role: string[] }): Promise<E.Either<ErrUserCreated, UserDomain>> {
    const created = await this.insertItem(args);
    if (E.isLeft(created)) {
      return created;
    }
    const found = await this.userQuery.getById(created.right);
    if (E.isLeft(found)) {
      return E.left(new ErrUserCreated(created.right.toString()));
    }
    return E.right(found.right);
  }

  async insertItem(entity: NewUserEntity): Promise<E.Either<ErrUserCreated, number>> {
    const queryResult = await this.db.insert(UserTable).values(entity).returning({ insertedId: UserTable.id });
    const inserted = O.fromNullable(queryResult[0]);
    if (O.isNone(inserted)) {
      return E.left(new ErrUserCreated(entity.email));
    }
    return E.right(inserted.value.insertedId);
  }
}
