import { AppDataSource } from "@shared/infra/typeorm/data-source";
import { User } from "../entities/User";
import { Repository } from "typeorm";
import { IUsersRepository } from "@modules/users/domains/repositories/IUsersRepository";

export default class UsersRepository implements IUsersRepository {
  private ormRepository: Repository<User>;

  constructor() {
    this.ormRepository = AppDataSource.getRepository(User);
  }

  async findByName(name: string): Promise<User | null> {
    return this.ormRepository.findOneBy({ name });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.ormRepository.findOneBy({ email });
  }

  async findById(id: number): Promise<User | null> {
    return this.ormRepository.findOneBy({ id });
  }

  async find(): Promise<User[]> {
    return this.ormRepository.find();
  }

  create(data: Partial<User>): User {
    return this.ormRepository.create(data);
  }

  async save(user: User): Promise<User> {
    return this.ormRepository.save(user);
  }

  async remove(user: User): Promise<void> {
    await this.ormRepository.remove(user);
  }
}
