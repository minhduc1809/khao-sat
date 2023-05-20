import { Transaction } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { BaseTransaction } from "../common/base-transaction.interface";
import { Injectable } from "@nestjs/common";

@Injectable()
export class SqlTransaction implements BaseTransaction<Transaction> {
    constructor(private readonly sequelize: Sequelize) {}
    async startTransaction(): Promise<Transaction> {
        const transaction = await this.sequelize.transaction();
        return transaction;
    }
    async commitTransaction(transaction: Transaction): Promise<Transaction> {
        await transaction.commit();
        return transaction;
    }

    async abortTransaction(transaction: Transaction): Promise<Transaction> {
        await transaction.rollback();
        return transaction;
    }
}
