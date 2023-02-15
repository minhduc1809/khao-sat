import { IsOptional } from "class-validator";

export class UserConditionDto {
    @IsOptional()
    firsname?: any;

    @IsOptional()
    lastname?: any;

    @IsOptional()
    fullname?: any;
}
