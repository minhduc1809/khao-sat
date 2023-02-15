import { TopicSubscription } from "@common/entities/topic-subscription.entity";
import { UserTopic } from "@common/entities/user-topic.entity";
import { Table } from "@module/repository";
import { MongoRepository } from "@module/repository/mongo/mongo.repository";
import { UserTopicRepository } from "@module/topic/repository/user-topic-repository.interface";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

export class UserTopicMongoRepository
    extends MongoRepository<UserTopic>
    implements UserTopicRepository
{
    constructor(
        @InjectModel(Table.USER_TOPIC)
        private readonly userTopicModel: Model<UserTopic>,
    ) {
        super(userTopicModel);
    }

    async bulkUserSubscribeTopic(
        batch: Array<Pick<UserTopic, "user"> & TopicSubscription>,
    ): Promise<void> {
        const distinctUserIds = [...new Set(batch.map((ts) => ts.user))];

        const unorderBulk =
            this.userTopicModel.collection.initializeUnorderedBulkOp();
        distinctUserIds.forEach((user) => {
            unorderBulk.find({ user }).upsert().updateOne({});
        });
        await unorderBulk.execute();

        const orderBulk =
            this.userTopicModel.collection.initializeOrderedBulkOp();
        batch.forEach((ts) => {
            const { user, ...subscription } = ts;
            orderBulk
                .find({
                    user,
                    "subscriptions.topic": { $ne: ts.topic },
                })
                .updateOne({ $push: { subscriptions: subscription } });
        });
        await orderBulk.execute();
    }

    async existMaxSubscription(
        user: string,
        maxLength: number,
    ): Promise<boolean> {
        return this.exists({
            user,
            [`subscriptions.${maxLength}`]: { $exists: true },
        });
    }
}
