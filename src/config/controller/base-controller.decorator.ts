import {
  AllowSystemRoles,
  Authorization,
} from "@common/decorator/auth.decorator";
import {
  BaseControllerConfig,
  BaseRoute,
} from "@config/controller/base-controller.interface";
import { applyDecorators } from "@nestjs/common";

export const BaseControllerAuthorization = (config: BaseControllerConfig) => {
  const decorators: ClassDecorator[] = [];

  const authorization = config?.authorize;
  if (authorization) {
    decorators.push(Authorization());
    const controllerRoles = config?.roles;
    if (controllerRoles) {
      decorators.push(AllowSystemRoles(...controllerRoles));
    }
  }

  return applyDecorators(...decorators);
};

export const BaseRouteAuthorization = (
  route: BaseRoute,
  config: BaseControllerConfig,
) => {
  const decorators: MethodDecorator[] = [];

  const authorization = config?.authorize;
  if (authorization) {
    const routeConfig = config?.routes?.[route];
    const routeRoles = routeConfig?.roles;
    if (routeRoles) {
      decorators.push(AllowSystemRoles(...routeRoles));
    }
  }

  return applyDecorators(...decorators);
};
