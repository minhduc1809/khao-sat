import { Entity } from "@module/repository";
import { MongoRepository } from "@module/repository/mongo/mongo.repository";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { LoaiCauHoiKhaoSat } from "../common/khao-sat.constant";
import { UpdateKhaoSatDto } from "../dto/update-khao-sat.dto";
import { CauTraLoiKhaoSat } from "../entities/cau-tra-loi-khao-sat.entity";
import { KhaoSat } from "../entities/khao-sat.entity";
import { CauTraLoiKhaoSatRepository } from "./cau-tra-loi-khao-sat.interface";

export class CauTraLoiKhaoSatMongoRepository
    extends MongoRepository<CauTraLoiKhaoSat>
    implements CauTraLoiKhaoSatRepository
{
    constructor(
        @InjectModel(Entity.CAU_TRA_LOI_KHAO_SAT)
        private readonly cauTraLoiKhaoSatModel: Model<CauTraLoiKhaoSat>,
    ) {
        super(cauTraLoiKhaoSatModel);
    }

    async updateBulk(khaoSat: KhaoSat, dto: UpdateKhaoSatDto) {
        const bulk =
            this.cauTraLoiKhaoSatModel.collection.initializeUnorderedBulkOp();
        const mapSingleOldCorrect: { [field: string]: string } = {};
        const mapSingleNewCorrect: { [field: string]: string } = {};
        khaoSat.danhSachKhoi.forEach((khoi) => {
            khoi.danhSachCauHoi.forEach((cauHoi) => {
                switch (cauHoi.loai) {
                    case LoaiCauHoiKhaoSat.SINGLE_CHOICE: {
                        cauHoi?.luaChon?.forEach((op) => {
                            if (op.dung === true) {
                                mapSingleOldCorrect[cauHoi._id] = op.noiDung;
                            }
                        });
                        break;
                    }
                }
            });
        });
        dto.danhSachKhoi?.forEach((khoi) => {
            khoi.danhSachCauHoi.forEach((cauHoi) => {
                if (cauHoi._id) {
                    switch (cauHoi.loai) {
                        case LoaiCauHoiKhaoSat.SINGLE_CHOICE: {
                            cauHoi?.luaChon?.forEach((op) => {
                                if (op.dung === true) {
                                    mapSingleNewCorrect[cauHoi._id] =
                                        op.noiDung;
                                }
                            });
                            break;
                        }
                    }
                }
            });
        });
        for (const [idCauHoi, noiDungDungMoi] of Object.entries(
            mapSingleNewCorrect,
        )) {
            if (idCauHoi in mapSingleOldCorrect) {
                const noiDungDungCu = mapSingleOldCorrect[idCauHoi];
                if (noiDungDungCu !== noiDungDungMoi) {
                    bulk.find({
                        idKhaoSat: khaoSat._id,
                        danhSachTraLoi: {
                            $elemMatch: {
                                idCauHoi,
                                listLuaChon: noiDungDungCu,
                            },
                        },
                    }).update({
                        $set: {
                            "danhSachTraLoi.$.correct": false,
                        },
                        $inc: { totalCorrect: -1 },
                    });
                    bulk.find({
                        idKhaoSat: khaoSat._id,
                        danhSachTraLoi: {
                            $elemMatch: {
                                idCauHoi,
                                listLuaChon: noiDungDungMoi,
                            },
                        },
                    }).update({
                        $set: {
                            "danhSachTraLoi.$.correct": true,
                        },
                        $inc: { totalCorrect: 1 },
                    });
                }
            }
        }
        if (bulk.length > 0) {
            await bulk.execute();
        }
    }

    distinct(field: string, condition: any): any {
        return this.cauTraLoiKhaoSatModel.distinct(field, condition);
    }

    async save(dto: CauTraLoiKhaoSat): Promise<CauTraLoiKhaoSat> {
        const document = new this.cauTraLoiKhaoSatModel(dto);
        const res = await document.save();
        return res.toJSON();
    }
}
