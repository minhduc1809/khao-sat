import { Entity } from "@module/repository";
import { MongoRepository } from "@module/repository/mongo/mongo.repository";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { DmCauHoiKhaoSat } from "../entities/dm-cau-hoi-khao-sat.entity";
import { DmCauHoiKhaoSatRepository } from "./dm-cau-hoi-khao-sat-repository.interface";
export class DmCauHoiKhaoSatMongoRepository
    extends MongoRepository<DmCauHoiKhaoSat>
    implements DmCauHoiKhaoSatRepository
{
    constructor(
        @InjectModel(Entity.DM_CAU_HOI_KHAO_SAT)
        private readonly thongTinKhaiBaoKhaoSat: Model<DmCauHoiKhaoSat>,
    ) {
        super(thongTinKhaiBaoKhaoSat);
    }
}
