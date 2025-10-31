import { ApiRecordResponse } from "@common/decorator/api.decorator";
import { ReqUser } from "@common/decorator/auth.decorator";
import { UploadFile } from "@common/decorator/file.decorator";
import { InternalController } from "@common/decorator/route.decorator";
import { User } from "@module/user/entities/user.entity";
import { Body, Post, UploadedFile } from "@nestjs/common";
import { MessagePattern, Transport } from "@nestjs/microservices";
import { ApiBody, ApiConsumes } from "@nestjs/swagger";
import { CreateFileResponseDto } from "./dto/create-file-response.dto";
import { CreateFileDto } from "./dto/create-file.dto";
import { FileService } from "./file.service";
import { FileUploadTransform } from "./pipe/file-upload-transform.pipe";

@InternalController("file")
export class FileInternalController {
    constructor(private readonly fileService: FileService) {}

    @Post()
    @ApiConsumes("multipart/form-data")
    @UploadFile()
    @ApiRecordResponse(CreateFileResponseDto)
    @ApiBody({ type: CreateFileDto })
    async create(
        @ReqUser() user: User,
        @Body(FileUploadTransform) dto: CreateFileDto,
        @UploadedFile() file: Express.Multer.File,
    ) {
        const data = await this.fileService.create(user, dto, file);
        return data;
    }

    @Post("migrate")
    async migrate() {
        return this.fileService.migrateDbToS3();
    }

    @MessagePattern("file/migrate", Transport.TCP)
    async migrateDataTcp() {
        return this.fileService.migrateDbToS3();
    }
}
