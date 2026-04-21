export class ExternalDependencyRepository {
    async getById(_id: string, _query?: any): Promise<any> {
        return null;
    }

    async getOne(_condition: any, _query?: any): Promise<any> {
        return null;
    }

    async getMany(_condition: any, _query?: any): Promise<any[]> {
        return [];
    }

    async create(document: any, _query?: any): Promise<any> {
        return document;
    }

    async updateById(_id: string, _update: any, _query?: any): Promise<any> {
        return null;
    }

    async updateOne(_condition: any, _update: any, _query?: any): Promise<any> {
        return null;
    }

    async exists(_condition?: any, _query?: any): Promise<boolean> {
        return false;
    }

    async count(_condition?: any, _query?: any): Promise<number> {
        return 0;
    }

    async distinct(
        _field: string,
        _condition?: any,
        _query?: any,
    ): Promise<any[]> {
        return [];
    }
}
