import { BaseRepository } from "@module/repository/common/base-repository.interface";
import { KhaoSat } from "../entities/khao-sat.entity";
import { UpdateKhaoSatDto } from "../dto/update-khao-sat.dto";
import { GetManyQuery, UpdateOneQuery } from "@common/constant";

export interface KhaoSatRepository extends BaseRepository<KhaoSat> {
    updateOneSet(
        condition: any,
        update: UpdateKhaoSatDto,
        query: UpdateOneQuery,
    ): any;

    updateOneUnset(
        condition: any,
        update: UpdateKhaoSatDto,
        query: UpdateOneQuery,
    ): any;

    getPagingComponent(condition: any, option: GetManyQuery): any;
    bulk(condtion: any, update: any): any;
}
