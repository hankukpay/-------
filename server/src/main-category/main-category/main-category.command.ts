import { Inject, Injectable } from '@nestjs/common';
import { DB, SEYE_DB } from '../../database/database.module';
import { MainCategoryTranslateCommand } from '../translate/main-category-translate.command';

@Injectable()
export class MainCategoryCommand {
  constructor(
    @Inject(SEYE_DB)
    private readonly db: DB,
    private readonly mainCategoryTranslateCommand: MainCategoryTranslateCommand,
  ) {}
}
