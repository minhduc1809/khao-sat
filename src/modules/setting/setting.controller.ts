import { Body, Controller, Get, Param, Put } from "@nestjs/common";
import { SettingService } from "./setting.service";
import { BaseControllerFactory } from "@config/controller/base-controller-factory";
import { Setting } from "./entities/setting.entity";
import { SettingConditionDto } from "./dto/setting-condition.dto";
import { CreateSettingDto } from "./dto/create-setting.dto";
import { ApiParam, ApiTags } from "@nestjs/swagger";
import { SettingKey } from "./common/constant";
import { SetSettingValue } from "./dto/set-setting-value.dto";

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
    @AllowAllSsoRoles()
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
function AllowAllSsoRoles(): (target: SettingController, propertyKey: "getSettingValue", descriptor: TypedPropertyDescriptor<(key: SettingKey) => Promise<import("./entities/value/setting-init-data.entity").SettingInitData | import("./entities/value/setting-file-storage.entity").SettingFileStorage | import("./entities/value/setting-server.entity").SettingServer>>) => void | TypedPropertyDescriptor<...> {
    throw new Error("Function not implemented.");
}

