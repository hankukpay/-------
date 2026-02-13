import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';
import { ProductTranslateCommand } from '../translate/product-translate.command';

@Injectable()
export class ProductCommand {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
    private readonly productTranslateCommand: ProductTranslateCommand,
  ) {}
}
