import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { User } from "../infra/database/entities/User";
import { IUsersRepository } from "../domains/repositories/IUsersRepository";
import path from "path";
import uploadConfig from "@config/upload";
import fs from "fs";

interface IUpdateUserAvatar {
  userId: number;
  avatarFileName: string;
}

@Service()
export default class UpdateUserAvatarService {
  constructor(
    @Inject("UsersRepository")
    private readonly usersRepository: IUsersRepository
  ) {}

  async execute({ userId, avatarFileName }: IUpdateUserAvatar): Promise<User> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError("User not found.", 404);
    }

    if (user.avatar) {
      const userAvatarFilePath = path.join(uploadConfig.directory, user.avatar);

      try {
        await fs.promises.stat(userAvatarFilePath);
        await fs.promises.unlink(userAvatarFilePath);
      } catch {
        // Se o arquivo não existir, ignora o erro
      }
    }

    user.avatar = avatarFileName;

    await this.usersRepository.save(user);
    return user;
  }
}
