import { StrObjectId } from "@common/constant";
import { TopicSubscription } from "@common/entities/topic-subscription.entity";
import { BaseEntity } from "@common/interface/base-entity.interface";
import { Table } from "@module/repository";
import { Prop, raw, Schema, SchemaFactory } from "@nestjs/mongoose";

@Schema({ collection: Table.USER_TOPIC })
export class UserTopic implements BaseEntity {
    @StrObjectId()
    _id: string;

    @Prop({ required: true, ref: Table.USER, index: true })
    user: string;

    @Prop(raw([{ type: TopicSubscription }]))
    subscriptions: TopicSubscription[];
}

export const UserTopicSchema = SchemaFactory.createForClass(UserTopic);
UserTopicSchema.index({ user: 1, "subscriptions.topic": 1 });
