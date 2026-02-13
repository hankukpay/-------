import { Module } from '@nestjs/common';
import { EventCommand } from './event/event.command';
import { EventQuery } from './event/event.query';
import { EventTranslateCommand } from './translate/event-translate.command';
import { EventTranslateQuery } from './translate/event-translate.query';
import { ProductModule } from '../product/product.module';

@Module({
  imports: [ProductModule],
  providers: [EventCommand, EventQuery, EventTranslateCommand, EventTranslateQuery],
  exports: [EventQuery, EventTranslateQuery],
})
export class EventModule {}
