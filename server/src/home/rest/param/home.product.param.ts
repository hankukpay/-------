import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class HomeProductByIdsQuery {
  @ApiProperty({
    description: 'Product ID list',
    example: '1, 2, 3',
    type: String,
  })
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map((v) => parseInt(v));
    }
  })
  ids: number[];

  constructor(ids: number[]) {
    this.ids = ids;
  }
}

export class HomeProductByCodesQuery {
  @ApiProperty({
    description: 'Product code list (comma-separated)',
    example: 'ABC123,DEF456',
    type: String,
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',').map((v) => v.trim()) : value,
  )
  codes: string[];

  constructor(codes: string[]) {
    this.codes = codes;
  }
}
