export class CommonQueryDto {
    select?: { [field: string]: 0 | 1 };
    sort?: { [field: string]: -1 | 1 };
    page?: number;
    limit?: number;
    skip?: number;
}
