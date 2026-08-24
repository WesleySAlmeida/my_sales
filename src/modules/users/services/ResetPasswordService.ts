import AppError from "@shared/errors/AppError";
import { UserTokensRepositories } from "../infra/database/repositories/UserTokensRepositories";
import { usersRepositories } from "../infra/database/repositories/UsersRepositories";
import { isAfter, addHours } from "date-fns";
import { hash } from "bcrypt";

interface IResetPassword {
  token: string;
  password: string;
}


export default class ResetPasswordService {
  async execute({token, password}: IResetPassword): Promise<void> {


    const userToken = await UserTokensRepositories.findByToken(token);


    if(!userToken) {
      throw new AppError('User token is not exists', 404);
    }

    const user = await usersRepositories.findById(userToken.user_id);

    if(!user) {
      throw new AppError('User is not exists', 404);
    }

    const tokenCreatedAt = userToken.created_at

    const compareDate = addHours(tokenCreatedAt, 2)


    if(isAfter(new Date(), compareDate)) {
      throw new AppError('Token expired', 401);
    }


    user.password = await hash(password, 10);

    console.log("Atualizando senha...");
    await usersRepositories.save(user);
    console.log("Senha atualizada!");
  }
}
