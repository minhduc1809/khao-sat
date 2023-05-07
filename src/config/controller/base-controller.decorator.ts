import {
    AllowSystemRoles,
    Authorization,
} from "@common/decorator/auth.decorator";
import {
    BaseControllerConfig,
    BaseRoute,
} from "@config/controller/base-controller.interface";
import { SystemRole } from "@module/user/common/constant";
import { Delete, Get, Patch, Post, Put, applyDecorators } from "@nestjs/common";

export const BaseControllerSetup = (config: BaseControllerConfig) => {
    const decorators: ClassDecorator[] = [];

    const authorization = config?.authorize ?? true;
    if (authorization) {
        decorators.push(Authorization());
        const controllerRoles = config?.roles;
        if (controllerRoles) {
            decorators.push(AllowSystemRoles(...controllerRoles));
        }
    }

    return applyDecorators(...decorators);
};

export const BaseRouteSetup = (
    route: BaseRoute,
    config: BaseControllerConfig,
    method: "get" | "post" | "put" | "patch" | "delete",
) => {
    const decorators: MethodDecorator[] = [];
    const routeConfig = config?.routes?.[route] || {};
    const enable = routeConfig.enable ?? true;
    if (enable) {
        const authorization = config?.authorize ?? true;
        if (authorization) {
            const routeRoles = routeConfig.roles ||
                config?.roles || [SystemRole.ADMIN];
            if (routeRoles) {
                decorators.push(AllowSystemRoles(...routeRoles));
            }
        }

        let path: string;
        switch (route) {
            case "create": {
                path = "";
                break;
            }
            case "getById":
            case "updateById":
            case "deleteById": {
                path = ":id";
                break;
            }
            case "getMany": {
                path = "many";
                break;
            }
            case "getPage": {
                path = "page";
                break;
            }
            case "importDefinition": {
                path = "entity-definition/import";
                break;
            }
            case "exportDefinition": {
                path = "entity-definition/export";
                break;
            }
            case "importXlsxTemplate": {
                path = "import/template/xlsx";
                break;
            }
            case "exportXlsx": {
                path = "export/xlsx";
                break;
            }
            default: {
                path = "";
                break;
            }
        }

        switch (method) {
            case "get": {
                decorators.push(Get(path));
                break;
            }
            case "post": {
                decorators.push(Post(path));
                break;
            }
            case "put": {
                decorators.push(Put(path));
                break;
            }
            case "patch": {
                decorators.push(Patch(path));
                break;
            }
            case "delete": {
                decorators.push(Delete(path));
                break;
            }
            default: {
                break;
            }
        }
    }
    return applyDecorators(...decorators);
};
