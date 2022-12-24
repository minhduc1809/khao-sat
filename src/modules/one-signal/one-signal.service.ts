import { User } from "@common/entities/user.entity";
import { UpdateOneSignalUserDto } from "@module/one-signal/dto/update-onesignal-user.dto";
import {
  InjectOneSignalClient,
  OneSignalClient,
} from "@module/one-signal/provider/one-signal-client.provider";
import { OneSignalUserRepository } from "@module/one-signal/repository/one-signal-user-repository.interface";
import { Table } from "@module/repository";
import { InjectRepository } from "@module/repository/common/repository";
import { Injectable, NotFoundException } from "@nestjs/common";

@Injectable()
export class OneSignalService {
  constructor(
    @InjectRepository(Table.ONE_SIGNAL_USER)
    private readonly oneSignalUserRepository: OneSignalUserRepository,
    @InjectOneSignalClient()
    private readonly oneSignalClient: OneSignalClient,
  ) {}

  async existPlayerId(id: string) {
    try {
      if (id) {
        const res = await this.oneSignalClient.viewDevice(id);
        if (
          res.statusCode === 200 &&
          res.body?.id === id &&
          res.body?.invalid_identifier !== true
        ) {
          return true;
        }
      }
      return false;
    } catch (err) {
      return false;
    }
  }

  async updateOneSignalUser(user: User, dto: UpdateOneSignalUserDto) {
    const existId = await this.existPlayerId(dto.playerId);
    if (existId) {
      await this.oneSignalUserRepository.updateOne(
        { playerId: dto.playerId },
        { user: user._id },
        { upsert: true, new: true },
      );
    } else {
      throw new NotFoundException();
    }
  }
}
