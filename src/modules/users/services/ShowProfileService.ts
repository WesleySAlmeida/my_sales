import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { User } from "../infra/database/entities/User";
import { IUsersRepository } from "../domains/repositories/IUsersRepository";

interface IShowProfileRequest {
  user_id: number;
}

@Service()
export default class ShowProfileService {
  constructor(
    @Inject("UsersRepository")
    private readonly usersRepository: IUsersRepository
  ) {}

  public async execute({ user_id }: IShowProfileRequest): Promise<User> {
    const user = await this.usersRepository.findById(user_id);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return user;
  }
}
