import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Controller, Get, HttpStatus } from '@nestjs/common';
import { MainCategoryQuery } from '../../main-category/main-category/main-category.query';
import { MainCategoryModel } from './model/home.main-category.model';

@ApiTags('homepage')
@Controller({ path: 'home/main-categories' })
export class HomeMainCategoryController {
  constructor(private mainCategoryQuery: MainCategoryQuery) {}

  @ApiOperation({ summary: 'list main cate' })
  @ApiResponse({ status: HttpStatus.OK, type: MainCategoryModel, isArray: true })
  @Get()
  async list(): Promise<MainCategoryModel[]> {
    const mainCategoryDomains = await this.mainCategoryQuery.list();
    return mainCategoryDomains.map((e) => MainCategoryModel.from(e));
  }
}
