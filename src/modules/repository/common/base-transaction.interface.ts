export interface BaseTransaction<T = unknown> {
    startTransaction(
        option?: { transaction?: T } & Record<string, unknown>,
    ): Promise<T>;
    commitTransaction(transaction: T): Promise<T>;
    abortTransaction(transaction: T): Promise<T>;
}
