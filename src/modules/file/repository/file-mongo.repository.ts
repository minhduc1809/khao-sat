import { File } from "@common/entities/file.entity";
import { FileRepository } from "@module/file/repository/file-repository.interface";
import { Table } from "@module/repository";
import { MongoRepository } from "@module/repository/mongo/mongo.repository";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

export class FileMongoRepository
    extends MongoRepository<File>
    implements FileRepository
{
    constructor(
        @InjectModel(Table.FILE) private readonly fileModel: Model<File>,
    ) {
        super(fileModel);
    }
}
