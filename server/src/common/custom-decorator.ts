import { SetMetadata } from '@nestjs/common';
import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export function IsZonedDateTimeString(validationOptions?: ValidationOptions) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      name: 'isZonedDateTimeString',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [],
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          // Z 또는 시간대 오프셋(+09:00, -05:00 등)을 허용하는 정규 표현식
          const dateFormatRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}(Z|[+-]\d{2}:\d{2})$/;
          return dateFormatRegex.test(value);
        },
        defaultMessage(args: ValidationArguments) {
          return `invalid date time format value [yyyy-MM-dd'T'HH:mm:ss.SSSXXX]!`;
        },
      },
    });
  };
}
