import { IUsersRepository } from "../IUsersRepository";
import { IUser } from "../../models/IUser";


interface IRequest {
  name: string;
  email: string;
  password: string;
}

class FakeUsersRepository implements IUsersRepository {
  private users: IRequest[] = [];

  public async findByName(name: string): Promise<IRequest | null> {
    const findUser = this.users.find(user => user.name === name);
    return findUser || null;
  }

  public async findByEmail(email: string): Promise<IUser | null> {
    const findUser = this.users.find(user => user.email === email);
    return findUser || null;
  }

  public async findById(id: number): Promise<IRequest | null> {
    const findUser = this.users.find(user => user.id === id);
    return findUser || null;
  }

  public async find(): Promise<IRequest[]> {
    return this.users;
  }

  public create(data: IRequest): IRequest {
    const user = { ...data };
    this.users.push(user);
    return user;
  }
}
