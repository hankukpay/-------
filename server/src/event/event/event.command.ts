import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';

@Injectable()
export class EventCommand {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
  ) {}
}
