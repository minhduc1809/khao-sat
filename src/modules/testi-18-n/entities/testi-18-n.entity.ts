import { EntityDefinition } from "@common/constant/class/entity-definition";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { ApiProperty } from "@nestjs/swagger";

export class Testi18N implements BaseEntity {
    _id: string;

    @EntityDefinition.field({ label: "testi18n.name", required: true })
    @ApiProperty({ description: "Tên" })
    name: string;

    @EntityDefinition.field({ label: "testi18n.code", required: true })
    @ApiProperty({ description: "Mã" })
    code: string;

    @EntityDefinition.field({ label: "testi18n.description" })
    @ApiProperty({ description: "Mô tả" })
    description: string;

    @EntityDefinition.field({ label: "testi18n.status" })
    @ApiProperty({ description: "Trạng thái" })
    status: string;

    @EntityDefinition.field({ label: "testi18n.createdAt" })
    @ApiProperty({ description: "Ngày tạo" })
    createdAt: Date;
}
