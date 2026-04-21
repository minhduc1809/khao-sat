import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsOptional, IsString } from "class-validator";

@Schema()
export class ThongTinNguoiTao {
    @IsString()
    @IsOptional()
    @Prop({ index: true })
    nhanSuSsoId: string;

    @IsString()
    @IsOptional()
    @Prop({ index: true })
    ten?: string;

    @IsString()
    @IsOptional()
    @Prop()
    maCanBo?: string;

    @IsString()
    @IsOptional()
    @Prop()
    maDonVi?: string;

    @IsString()
    @IsOptional()
    @Prop()
    tenDonVi?: string;

    @IsString()
    @IsOptional()
    @Prop()
    idDonVi?: string;
}

export const ThongTinNguoiTaoSchema =
    SchemaFactory.createForClass(ThongTinNguoiTao);
