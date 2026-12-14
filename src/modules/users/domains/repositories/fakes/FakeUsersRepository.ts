import { User } from "../../../infra/database/entities/User";

import { IUsersRepository } from "../IUsersRepository";

export default class FakeUsersRepository
  implements IUsersRepository {

  private users: User[] = [];

  private nextId = 1;

  // Buscar usuário pelo nome
  public async findByName(
    name: string
  ): Promise<User | null> {

    const user = this.users.find(
      user => user.name === name
    );

    return user || null;
  }

  // Buscar usuário pelo e-mail
  public async findByEmail(
    email: string
  ): Promise<User | null> {

    const user = this.users.find(
      user => user.email === email
    );

    return user || null;
  }

  // Buscar usuário pelo ID
  public async findById(
    id: number
  ): Promise<User | null> {

    const user = this.users.find(
      user => user.id === id
    );

    return user || null;
  }

  // Listar usuários
  public async find(): Promise<User[]> {
    return this.users;
  }

  // Criar usuário
  public create(data: Partial<User>): User {

    const user = new User();

    Object.assign(user, data);

    user.id = this.nextId++;

    user.created_at = new Date();
    user.updated_at = new Date();

    return user;
  }

  // Salvar usuário
  public async save(user: User): Promise<User> {

    const index = this.users.findIndex(
      item => item.id === user.id
    );

    if (index !== -1) {
      this.users[index] = user;
    } else {
      this.users.push(user);
    }

    return user;
  }

  // Remover usuário
  public async remove(user: User): Promise<void> {

    this.users = this.users.filter(
      item => item.id !== user.id
    );
  }
}
