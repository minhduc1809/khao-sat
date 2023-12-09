type TransactionOption = {
    isolationLevel?:
        | "READ_UNCOMMITTED"
        | "READ_COMMITTED"
        | "REPEATABLE_READ"
        | "SERIALIZABLE";
};

export interface BaseTransaction<T = unknown> {
    startTransaction(): Promise<T>;
    commitTransaction(transaction: T): Promise<T>;
    abortTransaction(transaction: T): Promise<T>;
}
