import { Body, Controller, HttpStatus, Post, Req, Res } from '@nestjs/common';
import { TmService } from './tm.service';
import { Response } from 'express';

@Controller()
export class TmController {
  constructor(private readonly tmService: TmService) {}

  @Post('/sync-test')
  async syncTest(
    @Req() req: Request,
    @Body('tttt') testBody: string,
    @Res() res: Response,
  ) {
    console.log(`Request URL: ${req.url}`);
    console.log(`Test param: ${testBody}`);
    try {
      await this.tmService.syncTest();
      res.status(HttpStatus.OK).send('OK');
    } catch (error) {
      console.error(error);
      res.status(HttpStatus.BAD_REQUEST).send('Error');
    }
  }
}
