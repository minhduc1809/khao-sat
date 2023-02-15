import { ApiRecordResponse } from "@common/decorator/api.decorator";
import { Authorization, ReqUser } from "@common/decorator/auth.decorator";
import { Notification } from "@common/entities/notification.entity";
import { User } from "@common/entities/user.entity";
import { CreateNotificationDto } from "@module/notification/dto/create-notification.dto";
import { NotificationService } from "@module/notification/notification.service";
import { Body, Controller, Post } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";

@Controller("notification")
@ApiTags("notification")
@Authorization()
export class NotificationController {
    constructor(private readonly notificationService: NotificationService) {}

    @ApiRecordResponse(Notification)
    @Post()
    async create(@ReqUser() user: User, @Body() dto: CreateNotificationDto) {
        return this.notificationService.createNotification(user, dto);
    }
}
