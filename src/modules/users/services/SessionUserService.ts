import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { IUsersRepository } from "../domains/repositories/IUsersRepository";
import { compare } from "bcrypt";
import { sign } from "jsonwebtoken";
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
      throw new AppError('Incorrect email/password combination.', 401);
    }

    const passwordConfirmed = await compare(password, user.password);


    if (!passwordConfirmed) {
      throw new AppError('Incorrect email/password combination.', 401);
    }


    console.log('APP_SECRET configurada:', !!process.env.APP_SECRET);


    const secret = process.env.APP_SECRET;

    if (!secret) {
      throw new Error('APP_SECRET não está configurada!');
    }

    const token = sign({}, secret, {
      subject: String(user.id),
      expiresIn: '1d',
    });


    return { user, token };
  }
}
