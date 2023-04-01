import { StrObjectId } from "@common/constant";
import { Entity } from "@module/repository";
import { TopicSubscription } from "@module/topic/entities/topic-subscription.entity";
import { UserTopic } from "@module/topic/entities/user-topic.entity";
import { Column, Model, Table } from "sequelize-typescript";

@Table({ tableName: Entity.USER_TOPIC })
export class UserTopicModel extends Model implements UserTopic {
    @StrObjectId()
    _id: string;

    @Column
    user: string;

    // @Column
    subscriptions: TopicSubscription[];
}
