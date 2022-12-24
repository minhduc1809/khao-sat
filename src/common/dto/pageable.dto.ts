import { CommonQuery } from "@common/constant";
import { ApiProperty } from "@nestjs/swagger";

export class PageableDto<T = any> {
  total: number;
  offset: number;
  limit: number;
  page: number;

  @ApiProperty()
  result: T[];

  constructor(
    page: number,
    offset: number,
    limit: number,
    total: number,
    result: T[],
  ) {
    Object.assign(this, {
      page,
      offset,
      limit,
      total,
      result,
    });
  }

  static create(query: CommonQuery, total: number, result: any[]): PageableDto {
    return new PageableDto(
      query.page,
      query.offset,
      query.limit,
      total,
      result,
    );
  }
}
