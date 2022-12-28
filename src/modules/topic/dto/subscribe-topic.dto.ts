import { TopicSubscription } from "@common/entities/topic-subscription.entity";
import { PickType } from "@nestjs/swagger";

export class SubscribeTopicDto extends PickType(TopicSubscription, ["topic"]) {}
