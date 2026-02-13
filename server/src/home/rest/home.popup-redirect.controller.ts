import { Controller, Get, Logger, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PopupRedirectQuery } from '../query/popup-redirect.query';
import { PopupRedirectsResponseModel } from './model/home.popup-redirect.model';
import * as E from 'fp-ts/Either';

@ApiTags('Home')
@Controller('home/popup-redirects')
export class HomePopupRedirectController {
  private readonly logger = new Logger(HomePopupRedirectController.name);

  constructor(private readonly popupRedirectQuery: PopupRedirectQuery) {}

  @Get()
  @ApiOperation({ summary: 'Get popup redirects' })
  @ApiResponse({
    status: 200,
    description: 'Returns popup redirects',
    type: PopupRedirectsResponseModel,
  })
  async getPopupRedirects(): Promise<PopupRedirectsResponseModel> {
    const result = await this.popupRedirectQuery.findAll();

    if (E.isLeft(result)) {
      this.logger.error(`Failed to get popup redirects: ${result.left.message}`);
      return new PopupRedirectsResponseModel([]);
    }

    return PopupRedirectsResponseModel.from(result.right);
  }
}
