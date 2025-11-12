import { Configuration } from "@config/configuration";
import { HttpService } from "@nestjs/axios";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Method, ResponseType } from "axios";
import { lastValueFrom } from "rxjs";
import { InternalHttpClients } from "./common/constant";

@Injectable()
export class InternalHttpService {
    constructor(
        private httpService: HttpService,
        private readonly configService: ConfigService<Configuration>,
    ) {}

    async request(
        client: (typeof InternalHttpClients)[number],
        method: Method,
        endpoint: string,
        options: {
            params?: Record<string, unknown>;
            data?: any;
            header?: Record<string, string | string[]>;
            responseType?: ResponseType;
        },
    ) {
        const httpConfig = this.configService.get("internal.http", {
            infer: true,
        })?.[client];
        const apiKey =
            httpConfig?.apiKey ||
            this.configService.get("server.gwApiKey", { infer: true });
        const url = `${httpConfig?.address}/${endpoint}`;
        return lastValueFrom(
            this.httpService.request({
                method,
                url,
                data: options.data,
                params: options.params,
                headers: { ...options.header, "x-gw-api-key": apiKey },
                responseType: options.responseType,
            }),
        );
    }
}
