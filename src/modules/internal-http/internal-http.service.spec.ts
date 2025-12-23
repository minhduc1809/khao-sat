import { Test, TestingModule } from "@nestjs/testing";
import { InternalHttpService } from "./internal-http.service";

describe("InternalHttpService", () => {
    let service: InternalHttpService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [InternalHttpService],
        }).compile();

        service = module.get<InternalHttpService>(InternalHttpService);
    });

    it("should be defined", () => {
        expect(service).toBeDefined();
    });
});
