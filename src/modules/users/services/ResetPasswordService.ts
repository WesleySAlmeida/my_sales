import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { IUsersRepository } from "../domains/repositories/IUsersRepository";
import { IUserTokensRepository } from "../domains/repositories/IUserTokensRepository";
import { isAfter, addHours } from "date-fns";
import { hash } from "bcrypt";
import { IResetPassword } from "../domains/models/IResetPassword";

@Service()
export default class ResetPasswordService {
  constructor(
    @Inject("UsersRepository")
    private readonly usersRepository: IUsersRepository,

    @Inject("UserTokensRepository")
    private readonly userTokensRepository: IUserTokensRepository
  ) {}

  async execute({ token, password }: IResetPassword): Promise<void> {
    const userToken = await this.userTokensRepository.findByToken(token);

    if (!userToken) {
      throw new AppError("User token does not exist", 404);
    }

    const user = await this.usersRepository.findById(userToken.user_id);

    if (!user) {
      throw new AppError("User does not exist", 404);
    }

    // Verifica se o token expirou (2 horas)
    const tokenCreatedAt = userToken.created_at;
    const compareDate = addHours(tokenCreatedAt, 2);

    if (isAfter(new Date(), compareDate)) {
      throw new AppError("Token expired", 401);
    }

    // Atualiza a senha com bcrypt
    user.password = await hash(password, 10);

    await this.usersRepository.save(user);
  }
}
