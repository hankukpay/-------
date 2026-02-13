import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';
import { SubCategoryTranslateCommand } from '../translate/sub-category-translate.command';

@Injectable()
export class SubCategoryCommand {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
    private readonly subCategoryTranslateCommand: SubCategoryTranslateCommand,
  ) {}
}
