import { Module } from '@nestjs/common';
import { RpCodeService } from './rp-code.service';
import { SalesRawDataForSeyeService } from './sales-raw-data-for-seye.service';
import { LeadToTmSheetService } from './lead-to-tm-sheet.service';

@Module({
  providers: [RpCodeService, SalesRawDataForSeyeService, LeadToTmSheetService],
})
export class CronjobModule {}
