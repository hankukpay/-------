import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';
import { PopupRedirectDomain } from '../domain/popup-redirect.domain';
import { PopupRedirectTable } from '../../schema';
import * as E from 'fp-ts/Either';

@Injectable()
export class PopupRedirectQuery {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
  ) {}

  async findAll(): Promise<E.Either<Error, PopupRedirectDomain[]>> {
    try {
      const popupRedirects = await this.db.select().from(PopupRedirectTable).orderBy(PopupRedirectTable.id);

      return E.right(popupRedirects.map((entity) => PopupRedirectDomain.from(entity)));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return E.left(new Error(`Failed to fetch popup redirects: ${errorMessage}`));
    }
  }
}
