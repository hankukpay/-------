import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { LanguageTypeEnum } from '../schema';
import * as _ from 'lodash';
import { DateTimeUtils, ZonedDateTimeEntity } from './date-time.utils';

@Injectable()
export class LanguageValidationPipe implements PipeTransform {
  readonly allowed = LanguageTypeEnum.enumValues;

  transform(value: any) {
    if (_.isNil(value) || _.isEmpty(value)) {
      return undefined;
    }
    if (!this.isSupported(value)) {
      throw new BadRequestException(`Invalid language : ${value}`);
    }
    return value;
  }

  private isSupported(language: any) {
    return _.includes(this.allowed, language);
  }
}

@Injectable()
export class ZonedDateTimeValidationPipe implements PipeTransform {
  transform(value: string): ZonedDateTimeEntity | undefined {
    try {
      if (_.isNil(value) || _.isEmpty(value)) {
        return undefined;
      }
      return DateTimeUtils.parseIsoZonedDateTime(value);
    } catch (e) {
      throw new BadRequestException(`Invalid datetime format : ${value}`);
    }
  }
}
