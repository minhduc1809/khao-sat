import { Injectable } from "@nestjs/common";
import { Transaction } from "sequelize";
import { Sequelize } from "sequelize-typescript";
import { BaseTransaction } from "../common/base-transaction.interface";

@Injectable()
export class SqlTransaction implements BaseTransaction<Transaction> {
    constructor(private readonly sequelize: Sequelize) {}
    async startTransaction(
        option?: { transaction?: Transaction } & Record<string, unknown>,
    ): Promise<Transaction> {
        const { transaction } = option || {};
        const res = await this.sequelize.transaction({
            transaction,
            autocommit: false,
        });
        return res;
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
