import { GetManyQuery, UpdateOneQuery } from "@common/constant";
import { Entity } from "@module/repository";
import { MongoRepository } from "@module/repository/mongo/mongo.repository";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { UpdateKhaoSatDto } from "../dto/update-khao-sat.dto";
import { KhaoSat } from "../entities/khao-sat.entity";
import { KhaoSatRepository } from "./khao-sat.interface";

export class KhaoSatMongoRepository
    extends MongoRepository<KhaoSat>
    implements KhaoSatRepository
{
    constructor(
        @InjectModel(Entity.KHAO_SAT)
        private readonly khaoSatModel: Model<KhaoSat>,
    ) {
        super(khaoSatModel);
    }
    bulk(condtion: any, update: any) {
        const bulk = this.khaoSatModel.collection.initializeOrderedBulkOp();
    }
    updateOneSet(
        condition: any,
        update: UpdateKhaoSatDto,
        query: UpdateOneQuery,
    ) {
        // console.log(condition);
        return this.khaoSatModel.findByIdAndUpdate(
            condition,
            { $set: update },
            query,
        );
    }
    updateOneUnset(
        condition: any,
        update: UpdateKhaoSatDto,
        query: UpdateOneQuery,
    ): any {
        return this.khaoSatModel.findByIdAndUpdate(
            condition,
            { $unset: update },
            query,
        );
    }

    getPagingComponent(condition: any, option: GetManyQuery) {
        const total = this.khaoSatModel.countDocuments(condition);
        const data = this.khaoSatModel.find(condition).setOptions(option);
        return { total, data };
    }
}
