import { StrObjectId } from "@common/constant";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Table } from "@module/repository";
import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsString } from "class-validator";
import { HydratedDocument } from "mongoose";

@Schema({ collection: Table.FILE })
export class File implements BaseEntity {
    @StrObjectId()
    _id: string;

    @IsString()
    @Prop({ required: true })
    name: string;

    @IsString()
    @Prop()
    description?: string;

    @IsString()
    @Prop({ required: true, ref: Table.USER })
    author: string;

    @IsString()
    @Prop({ required: true })
    authorName: string;

    @IsString()
    @Prop({ required: true })
    mimetype: string;
}

export const FileSchema = SchemaFactory.createForClass(File);
export type FileDocument = HydratedDocument<File>;
