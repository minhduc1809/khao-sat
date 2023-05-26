import { BaseImportService } from "@config/service/base-import.service";
import { Table } from "@module/repository";
import { InjectRepository } from "@module/repository/common/repository";
import { Injectable } from "@nestjs/common";
import { User } from "../entities/user.entity";
import { UserRepository } from "../repository/user-repository.interface";

@Injectable()
export class UserImportService extends BaseImportService<User, UserRepository> {
    constructor(
        @InjectRepository(Table.USER)
        private readonly userRepository: UserRepository,
    ) {
        super(userRepository);
    }
}
