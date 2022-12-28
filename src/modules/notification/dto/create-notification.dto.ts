import { Notification } from "@common/entities/notification.entity";
import { OmitType } from "@nestjs/swagger";

export class CreateNotificationDto extends OmitType(Notification, ["_id"]) {}
