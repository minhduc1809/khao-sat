import { Test, TestingModule } from "@nestjs/testing";
import { KhaoSatController } from "./controller/khao-sat.controller";

describe("KhaoSatController", () => {
    let controller: KhaoSatController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [KhaoSatController],
        }).compile();

        controller = module.get<KhaoSatController>(KhaoSatController);
    });

    it("should be defined", () => {
        expect(controller).toBeDefined();
    });
});
