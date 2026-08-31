import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { User } from "../infra/database/entities/User";
import { IUsersRepository } from "../domains/repositories/IUsersRepository";
import { compare } from "bcrypt";
import { Secret, sign } from "jsonwebtoken";
import { ISessionResponse, ISessionUser } from "../domains/models/IUser";

@Service()
export default class SessionUserService {
  constructor(
    @Inject("UsersRepository")
    private readonly usersRepository: IUsersRepository
  ) {}

  async execute({ email, password }: ISessionUser): Promise<ISessionResponse> {
    const user = await this.usersRepository.findByEmail(email);

    if (!user) {
      throw new AppError("Incorrect email/password combination.", 401);
    }

    const passwordConfirmed = await compare(password, user.password);

    if (!passwordConfirmed) {
      throw new AppError("Incorrect email/password combination.", 401);
    }

    const token = sign({}, process.env.APP_SECRET as Secret, {
      subject: String(user.id),
      expiresIn: "1d",
    });

    return { user, token };
  }
}
