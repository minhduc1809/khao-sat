import { Inject } from "@nestjs/common";

export const RepositoryProvider = (name: string) => `${name}Repository`;
export const InjectRepository = (name: string) =>
  Inject(RepositoryProvider(name));
