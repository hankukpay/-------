import { Module } from '@nestjs/common';
import { SubCategoryCommand } from './sub-category/sub-category.command';
import { SubCategoryQuery } from './sub-category/sub-category.query';
import { SubCategoryTranslateQuery } from './translate/sub-category-translate.query';
import { SubCategoryTranslateCommand } from './translate/sub-category-translate.command';
import { MainCategoryModule } from '../main-category/main-category.module';

@Module({
  imports: [MainCategoryModule],
  providers: [SubCategoryCommand, SubCategoryQuery, SubCategoryTranslateQuery, SubCategoryTranslateCommand],
  exports: [SubCategoryQuery, SubCategoryTranslateQuery],
})
export class SubCategoryModule {}
