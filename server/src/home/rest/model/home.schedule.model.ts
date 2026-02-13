import { ApiProperty } from '@nestjs/swagger';
import { EDrPaletteSlotMinute } from '../../../dr-palette/response/dr-palette.response';

export class HomeScheduleTagModel {
  @ApiProperty({ type: String, description: 'TAG ID' })
  tagId: string;

  @ApiProperty({ type: String, description: '명' })
  name: string;

  @ApiProperty({ type: String, description: 'sub types', isArray: true })
  subtypes: string[];

  constructor(tagId: string, name: string, subtypes: string[]) {
    this.tagId = tagId;
    this.name = name;
    this.subtypes = subtypes;
  }
}

export class HomeScheduleModel {
  @ApiProperty({ type: String, description: '스케쥴 ID' })
  id: string;

  @ApiProperty({ type: String, description: '스케쥴 명' })
  name: string;

  constructor(scheduleId: string, name: string) {
    this.id = scheduleId;
    this.name = name;
  }
}

export class HomeScheduleADaySlotModel {
  @ApiProperty({ type: String, description: '년월일' })
  date: string; // 'yyyy-MM-dd' format

  @ApiProperty({ type: Number, description: 'slot interval' })
  slotIntervalsMinutes: number;

  constructor(date: string, slotIntervalsMinutes: number) {
    this.date = date;
    this.slotIntervalsMinutes = slotIntervalsMinutes;
  }
}

export class HomeScheduleADaySlotDetailModel {
  @ApiProperty({ type: String, description: '년월일' })
  date: string;

  @ApiProperty({ type: Number, description: 'slot interval' })
  slotIntervalsMinutes: number;

  @ApiProperty({ type: String, description: '가능시간' })
  availableSlots: string[]; // 'HH:mm' format

  @ApiProperty({ type: String, description: '불가시간' })
  occupiedSlots: string[]; // 'HH:mm' format

  constructor(date: string, slotIntervalsMinutes: number, availableSlots: string[], occupiedSlots: string[]) {
    this.date = date;
    this.slotIntervalsMinutes = slotIntervalsMinutes;
    this.availableSlots = availableSlots;
    this.occupiedSlots = occupiedSlots;
  }
}

export class ScheduleResponse {
  @ApiProperty({ type: String, description: '스케쥴 ID' })
  id: string;

  @ApiProperty({ type: String, description: '스케쥴 명' })
  name: string;

  @ApiProperty({ type: String, description: '스케쥴 명' })
  slotMinute: EDrPaletteSlotMinute;

  constructor(scheduleId: string, name: string, slotMinute: EDrPaletteSlotMinute) {
    this.id = scheduleId;
    this.name = name;
    this.slotMinute = slotMinute;
  }
}

export class ScheduleLocalDateResponse {
  @ApiProperty({ type: String })
  scheduleId: string;

  @ApiProperty({ type: String })
  date: string; // 'yyyy-MM-dd' format

  @ApiProperty({ type: Boolean })
  enabled: boolean;

  constructor(scheduleId: string, date: string, enabled: boolean) {
    this.scheduleId = scheduleId;
    this.date = date;
    this.enabled = enabled;
  }
}

export class ScheduleLocalDateTimeResponse {
  @ApiProperty({ type: String })
  scheduleId: string;

  @ApiProperty({ type: String })
  dateTime: string; // 'yyyy-MM-ddTHH:mm:ss' format

  @ApiProperty({ type: Boolean })
  enabled: boolean;

  constructor(scheduleId: string, dateTime: string, enabled: boolean) {
    this.scheduleId = scheduleId;
    this.dateTime = dateTime;
    this.enabled = enabled;
  }
}
