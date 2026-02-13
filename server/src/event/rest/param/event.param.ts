import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { LanguageTypeEnum, LanguageTypeOption } from '../../../schema';

export class EventTranslateParam {
  @ApiProperty({ type: String, enum: LanguageTypeEnum.enumValues, description: 'language' })
  @IsString()
  @IsIn(LanguageTypeEnum.enumValues)
  languageType: LanguageTypeOption;

  @ApiProperty({ type: String, description: '명' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ type: String, description: '설명' })
  @IsOptional()
  @IsString()
  description?: string;

  constructor(languageType: LanguageTypeOption, name: string | undefined, description: string | undefined) {
    this.languageType = languageType;
    this.name = name;
    this.description = description;
  }
}
