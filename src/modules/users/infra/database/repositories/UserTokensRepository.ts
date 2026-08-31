import { AppDataSource } from "@shared/infra/typeorm/data-source";
import UserToken from "../entities/UserToken";
import { Repository } from "typeorm";
import { IUserTokensRepository } from "@modules/users/domains/repositories/IUserTokensRepository";

export default class UserTokensRepository implements IUserTokensRepository {
  private ormRepository: Repository<UserToken>;

  constructor() {
    this.ormRepository = AppDataSource.getRepository(UserToken);
  }

  async findByToken(token: string): Promise<UserToken | null> {
    return this.ormRepository.findOneBy({ token });
  }

  async generate(user_id: number): Promise<UserToken | undefined> {
    const userToken = this.ormRepository.create({
      user_id,
    });

    await this.ormRepository.save(userToken);
    return userToken;
  }
}
