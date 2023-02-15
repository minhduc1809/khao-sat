import { Topic } from "@common/entities/topic.entity";
import { Table } from "@module/repository";
import { MongoRepository } from "@module/repository/mongo/mongo.repository";
import { TopicRepository } from "@module/topic/repository/topic-repository.interface";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

export class TopicMongoRepository
    extends MongoRepository<Topic>
    implements TopicRepository
{
    constructor(
        @InjectModel(Table.TOPIC) private readonly topicModel: Model<Topic>,
    ) {
        super(topicModel);
    }
}
