import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Controller, Get, HttpStatus, Param, ParseIntPipe } from '@nestjs/common';
import { EventQuery } from '../../event/event/event.query';
import * as E from 'fp-ts/Either';
import { HomeEventProductsModel } from './model/home.event-products.model';
import { sortBy } from 'lodash';

@ApiTags('homepage')
@Controller({ path: 'home/events' })
export class HomeEventController {
  constructor(private readonly eventQuery: EventQuery) {}

  @ApiOperation({ summary: 'list ongoing events' })
  @ApiResponse({ status: HttpStatus.OK, type: HomeEventProductsModel, isArray: true })
  @Get('ongoing')
  async listOnGoing(): Promise<HomeEventProductsModel[]> {
    const events = await this.eventQuery.listOnGoing();
    const filter = events.filter((e) => e.products.length > 0);
    return sortBy(
      filter.map((e) => HomeEventProductsModel.from(e)),
      ['seq', 'id'],
    );
  }

  @ApiOperation({ summary: 'get event by id' })
  @ApiResponse({ status: HttpStatus.OK, type: HomeEventProductsModel })
  @Get('id/:id')
  async getById(@Param('id', new ParseIntPipe({ optional: false })) id: number): Promise<HomeEventProductsModel> {
    const event = await this.eventQuery.getByIdWithProducts(id);
    if (E.isLeft(event)) {
      throw event.left;
    }
    return HomeEventProductsModel.from(event.right);
  }

  @ApiOperation({ summary: 'get event by code' })
  @ApiResponse({ status: HttpStatus.OK, type: HomeEventProductsModel })
  @Get('code/:code')
  async getByCode(@Param('code') code: string): Promise<HomeEventProductsModel> {
    const event = await this.eventQuery.getByCodeWithProducts(code);
    if (E.isLeft(event)) {
      throw event.left;
    }
    return HomeEventProductsModel.from(event.right);
  }
}
