import { TopicSubscription } from "@common/entities/topic-subscription.entity";
import { UserTopic } from "@common/entities/user-topic.entity";
import { BaseRepository } from "@module/repository/common/base-repository.interface";

export interface UserTopicRepository extends BaseRepository<UserTopic> {
    bulkUserSubscribeTopic(
        batch: Array<Pick<UserTopic, "user"> & TopicSubscription>,
    ): Promise<void>;

    existMaxSubscription(user: string, maxLength: number): Promise<boolean>;
}
