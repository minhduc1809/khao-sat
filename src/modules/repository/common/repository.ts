import { Inject, Provider, Type } from "@nestjs/common";

const RepositoryProviderName = (name: string) => `${name}Repository`;
export const RepositoryProvider = (
    name: string,
    repository: Type<any>,
): Provider => {
    return { provide: RepositoryProviderName(name), useClass: repository };
};
export const InjectRepository = (name: string) =>
    Inject(RepositoryProviderName(name));
