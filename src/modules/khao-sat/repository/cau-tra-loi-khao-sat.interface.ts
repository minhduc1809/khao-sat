import { BaseRepository } from "@module/repository/common/base-repository.interface";
import { UpdateKhaoSatDto } from "../dto/update-khao-sat.dto";
import { CauTraLoiKhaoSat } from "../entities/cau-tra-loi-khao-sat.entity";
import { KhaoSat } from "../entities/khao-sat.entity";

export interface CauTraLoiKhaoSatRepository extends BaseRepository<CauTraLoiKhaoSat> {
    updateBulk(khaoSat: KhaoSat, dto: UpdateKhaoSatDto): any;
    save(cauHoiKhaoSat: CauTraLoiKhaoSat): Promise<CauTraLoiKhaoSat>;
}
