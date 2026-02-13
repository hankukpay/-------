import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Controller, Get, HttpStatus, Param, ParseIntPipe } from '@nestjs/common';
import { SubCategoryQuery } from '../../sub-category/sub-category/sub-category.query';

import * as E from 'fp-ts/Either';
import { ProductQuery } from '../../product/product/product.query';
import { HomeSubCategoryProductsModel, SubCategoryModel } from './model/home.sub-category.model';
import { sortBy } from 'lodash';

@ApiTags('homepage')
@Controller({ path: 'home/sub-categories' })
export class HomeSubCategoryController {
  constructor(
    private readonly subCategoryQuery: SubCategoryQuery,
    private readonly productQuery: ProductQuery,
  ) {}

  @ApiOperation({ summary: 'list sub categories by main category id' })
  @ApiResponse({ status: HttpStatus.OK, isArray: true, type: HomeSubCategoryProductsModel })
  @Get('main-category-id/:mainCategoryId')
  async listByMainCategory(
    @Param('mainCategoryId', new ParseIntPipe({ optional: false })) mainCategoryId: number,
  ): Promise<HomeSubCategoryProductsModel[]> {
    const subCategoryProducts = await this.subCategoryQuery.listWithProductByMainCategory(mainCategoryId);
    const filtered = subCategoryProducts.filter((e) => e.products.length > 0);
    return sortBy(
      filtered.map((e) => HomeSubCategoryProductsModel.from(e)),
      ['seq', 'id'],
    );
  }

  @ApiOperation({ summary: 'get sub category' })
  @ApiResponse({ status: HttpStatus.OK, type: SubCategoryModel })
  @Get('id/:id')
  async getById(@Param('id', new ParseIntPipe({ optional: true })) id: number): Promise<SubCategoryModel> {
    const category = await this.subCategoryQuery.getById(id);
    if (E.isLeft(category)) {
      throw category.left;
    }
    return SubCategoryModel.from(category.right);
  }

  @ApiOperation({ summary: 'get sub category by sub category code' })
  @ApiResponse({ status: HttpStatus.OK, type: SubCategoryModel })
  @Get('code/:code')
  async getByCode(@Param('code') code: string): Promise<SubCategoryModel> {
    const category = await this.subCategoryQuery.getByCode(code);
    if (E.isLeft(category)) {
      throw category.left;
    }
    return SubCategoryModel.from(category.right);
  }
}
