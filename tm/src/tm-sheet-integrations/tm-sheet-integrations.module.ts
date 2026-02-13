import { Module } from '@nestjs/common';
import { TmController } from './tm.controller';
import { TmService } from './tm.service';

@Module({
  controllers: [TmController],
  providers: [TmService],
})
export class TmSheetIntegrationsModule {}
