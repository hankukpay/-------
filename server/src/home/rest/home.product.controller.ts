import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Controller, Get, HttpStatus, Param, ParseIntPipe, Query, ValidationPipe } from '@nestjs/common';
import { ProductQuery } from '../../product/product/product.query';
import { LanguageTypeEnum, LanguageTypeOption } from '../../schema';
import { LanguageValidationPipe } from '../../common/custom-pipes';
import { HomeProductByCodesQuery, HomeProductByIdsQuery } from './param/home.product.param';
import { ProductModel } from './model/home.products.model';

@ApiTags('homepage')
@Controller({ path: 'home/products' })
export class HomeProductController {
  constructor(private readonly productQuery: ProductQuery) {}

  @ApiOperation({ summary: 'get products by codes' })
  @ApiResponse({ status: HttpStatus.OK, type: ProductModel, isArray: true })
  @Get('codes')
  async listByCodes(@Query(ValidationPipe) query: HomeProductByCodesQuery): Promise<ProductModel[]> {
    const products = await this.productQuery.listByCodes(query.codes);
    return products.map((p) => ProductModel.from(p));
  }

  @ApiOperation({ summary: 'get products by ids' })
  @ApiResponse({ status: HttpStatus.OK, type: ProductModel, isArray: true })
  @Get('ids')
  async listByIds(@Query(ValidationPipe) query: HomeProductByIdsQuery): Promise<ProductModel[]> {
    const productEvents = await this.productQuery.listByIds(query.ids);
    return productEvents.map((product) => ProductModel.from(product));
  }

  @ApiOperation({ summary: 'list products by sub category id or event id' })
  @ApiResponse({ status: HttpStatus.OK, type: ProductModel, isArray: true })
  @Get('sub-category-id/:subCategoryId')
  async listBySubCategory(@Param('subCategoryId', new ParseIntPipe({ optional: false })) subCategoryId: number): Promise<ProductModel[]> {
    const productEvents = await this.productQuery.listBySubCategory(subCategoryId);
    return productEvents.map((product) => ProductModel.from(product));
  }

  @ApiOperation({ summary: 'list products by sub category code or event code' })
  @ApiResponse({ status: HttpStatus.OK, type: ProductModel, isArray: true })
  @Get('sub-category-code/:subCategoryCode')
  async listBySubCategoryCode(@Param('subCategoryCode') subCategoryCode: string): Promise<ProductModel[]> {
    const productEvents = await this.productQuery.listBySubCategoryCode(subCategoryCode);
    return productEvents.map((product) => ProductModel.from(product));
  }

  @ApiOperation({ summary: 'list products by sub category id or event id' })
  @ApiResponse({ status: HttpStatus.OK, type: ProductModel, isArray: true })
  @Get('event-id/:eventId')
  async listByEvent(@Param('eventId', new ParseIntPipe({ optional: false })) eventId: number): Promise<ProductModel[]> {
    const productEvents = await this.productQuery.listByEventId(eventId);
    return productEvents.map((product) => ProductModel.from(product));
  }

  @ApiOperation({ summary: 'list products by sub category code or event code' })
  @ApiResponse({ status: HttpStatus.OK, type: ProductModel, isArray: true })
  @Get('event-code/:eventCode')
  async listByEventCode(@Param('eventCode') eventCode: string): Promise<ProductModel[]> {
    const productEvents = await this.productQuery.listByEventCode(eventCode);
    return productEvents.map((product) => ProductModel.from(product));
  }

  @ApiOperation({ summary: 'get products by name' })
  @ApiResponse({ status: HttpStatus.OK, type: ProductModel, isArray: true })
  @ApiQuery({ type: String, name: 'word', description: 'name word', required: false })
  @ApiQuery({
    type: String,
    enum: LanguageTypeEnum.enumValues,
    name: 'language',
    description: 'language',
    required: false,
  })
  @Get('search')
  async search(@Query('word') word?: string, @Query('language', LanguageValidationPipe) language?: LanguageTypeOption): Promise<ProductModel[]> {
    const productEvents = await this.productQuery.listByWord(word, language);
    return productEvents.map((e) => ProductModel.from(e));
  }

  @ApiOperation({ summary: 'get hot deal products' })
  @ApiResponse({ status: HttpStatus.OK, type: ProductModel, isArray: true })
  @Get('hot-deal')
  async hotDeal(): Promise<ProductModel[]> {
    const productEvents = await this.productQuery.listHotDeal();
    return productEvents.map((e) => ProductModel.from(e));
  }
}
