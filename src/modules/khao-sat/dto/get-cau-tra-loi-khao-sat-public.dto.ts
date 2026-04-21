import { Allow } from "class-validator";

export class GetCauTraLoiKhaoSatPublicDto {
    @Allow()
    idDot: string;

    @Allow()
    email: string;

    @Allow()
    cmtCccd: string;
}
