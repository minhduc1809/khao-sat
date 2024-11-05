import { AllowSystemRoles } from "@common/decorator/auth.decorator";
import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { SystemRole } from "@module/user/common/constant";
import { Body, Controller, Get, Param, Put } from "@nestjs/common";
import { ApiParam, ApiTags } from "@nestjs/swagger";
import { SettingKey } from "./common/constant";
import { CreateSettingDto } from "./dto/create-setting.dto";
import { SetSettingValue } from "./dto/set-setting-value.dto";
import { SettingConditionDto } from "./dto/setting-condition.dto";
import { Setting } from "./entities/setting.entity";
import { SettingService } from "./setting.service";

@Controller("setting")
@ApiTags("setting")
export class SettingController extends BaseControllerFactory(
    Setting,
    SettingConditionDto,
    CreateSettingDto,
    CreateSettingDto,
    {
        routes: {
            create: {
                enable: false,
            },
            getById: {
                enable: false,
            },
            getOne: {
                enable: false,
            },
            getPage: {
                enable: false,
            },
            getMany: {
                enable: false,
            },
            updateById: {
                enable: false,
            },
            deleteById: {
                enable: false,
            },
        },
    },
) {
    constructor(private readonly settingService: SettingService) {
        super(settingService);
    }
    @Get(":key/value")
    @AllowSystemRoles(SystemRole.ADMIN, SystemRole.USER)
    @ApiParam({ name: "key", enum: SettingKey })
    async getSettingValue(@Param("key") key: SettingKey) {
        return this.settingService.getSettingValue(key);
    }

    @Put("value")
    async setSetting(@Body() dto: SetSettingValue) {
        return this.settingService.setSettingValue(
            dto.key as SettingKey,
            dto.value,
        );
    }
}
