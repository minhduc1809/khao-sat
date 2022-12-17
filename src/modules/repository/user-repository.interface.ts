import { User } from "@common/entities/user.entity";
import { BaseRepository } from "@config/repository/common/base-repository.interface";

export interface UserRepository extends BaseRepository<User> {
  getMe(user: User): Promise<User>;
}
