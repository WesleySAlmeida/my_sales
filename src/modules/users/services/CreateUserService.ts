import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { User } from "../infra/database/entities/User";
import { IUsersRepository } from "../domains/repositories/IUsersRepository";
import bcrypt from "bcrypt";
import { ICreateUser } from "../domains/models/ICreateUser";

@Service()
export default class CreateUserService {
  constructor(
    @Inject("UsersRepository")
    private readonly usersRepository: IUsersRepository
  ) {}

  async execute({ name, email, password }: ICreateUser): Promise<User> {
    const emailExists = await this.usersRepository.findByEmail(email);

    if (emailExists) {
      throw new AppError("Email address already used", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = this.usersRepository.create({
      name,
      email,
      password: hashedPassword,
    });

    await this.usersRepository.save(user);

    return user;
  }
}
