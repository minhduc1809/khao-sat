import { Entity } from "@module/repository";
import { MongoRepository } from "@module/repository/mongo/mongo.repository";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { ThongTinKhaiBaoKhaoSat } from "../entities/thong-tin-khai-bao-khao-sat.entity";
import { ThongTinKhaiBaoKhaoSatRepository } from "./thong-tin-khai-bao-khao-sat-repository.interface";

export class ThongTinKhaiBaoKhaoSatMongoRepository
    extends MongoRepository<ThongTinKhaiBaoKhaoSat>
    implements ThongTinKhaiBaoKhaoSatRepository
{
    constructor(
        @InjectModel(Entity.THONG_TIN_KHAI_BAO_KHAO_SAT)
        private readonly thongTinKhaiBaoKhaoSat: Model<ThongTinKhaiBaoKhaoSat>,
    ) {
        super(thongTinKhaiBaoKhaoSat);
    }
}
