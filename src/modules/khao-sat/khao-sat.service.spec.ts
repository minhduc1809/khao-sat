import { Test, TestingModule } from "@nestjs/testing";
import { KhaoSatService } from "./service/khao-sat.service";

describe("KhaoSatService", () => {
    let service: KhaoSatService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [KhaoSatService],
        }).compile();

        service = module.get<KhaoSatService>(KhaoSatService);
    });

    it("should be defined", () => {
        expect(service).toBeDefined();
    });
});
