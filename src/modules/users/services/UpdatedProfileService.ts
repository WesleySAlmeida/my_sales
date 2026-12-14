import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { User } from "../infra/database/entities/User";
import { IUsersRepository } from "../domains/repositories/IUsersRepository";
import { compare, hash } from "bcrypt";
import { IUpdateProfile } from "../domains/models/IUser";

@Service()
export default class UpdatedProfileService {
  constructor(
    @Inject("UsersRepository")
    private readonly usersRepository: IUsersRepository
  ) {}

  public async execute({
    user_id,
    name,
    email,
    password,
    old_password,
  }: IUpdateProfile): Promise<User> {
    const user = await this.usersRepository.findById(user_id);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    if (email) {
      const userUpdateEmail = await this.usersRepository.findByEmail(email);

      if (userUpdateEmail && userUpdateEmail.id !== user.id) {
        throw new AppError("There is already one user with this email", 409);
      }

      user.email = email;
    }

    if (password && !old_password) {
      throw new AppError("Old password is required.");
    }

    if (password && old_password) {
      const checkOldPassword = await compare(old_password, user.password);

      if (!checkOldPassword) {
        throw new AppError("Old password does not match");
      }

      user.password = await hash(password, 10);
    }

    if (name) {
      user.name = name;
    }

    await this.usersRepository.save(user);

    return user;
  }
}
