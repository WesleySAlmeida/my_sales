import { User } from "../../infra/database/entities/User";

export interface IUsersRepository {
  findByName(name: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findById(id: number): Promise<User | null>;
  find(): Promise<User[]>; // listar todos os usuários
  create(data: Partial<User>): User;
  save(user: User): Promise<User>;
  remove(user: User): Promise<void>;
}
