import { Module } from '@nestjs/common';
import { ProductCommand } from './product/product.command';
import { ProductQuery } from './product/product.query';
import { ProductTranslateQuery } from './translate/product-translate.query';
import { ProductTranslateCommand } from './translate/product-translate.command';
import { SubCategoryModule } from '../sub-category/sub-category.module';
import { MainCategoryModule } from '../main-category/main-category.module';

@Module({
  imports: [SubCategoryModule, MainCategoryModule],
  providers: [ProductCommand, ProductQuery, ProductTranslateQuery, ProductTranslateCommand],
  exports: [ProductCommand, ProductQuery, ProductTranslateQuery],
})
export class ProductModule {}
