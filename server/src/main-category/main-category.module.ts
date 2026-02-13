import { Module } from '@nestjs/common';
import { MainCategoryTranslateCommand } from './translate/main-category-translate.command';
import { MainCategoryTranslateQuery } from './translate/main-category-translate.query';
import { MainCategoryCommand } from './main-category/main-category.command';
import { MainCategoryQuery } from './main-category/main-category.query';

@Module({
  providers: [MainCategoryTranslateCommand, MainCategoryTranslateQuery, MainCategoryCommand, MainCategoryQuery],
  exports: [MainCategoryTranslateQuery, MainCategoryQuery],
})
export class MainCategoryModule {}
