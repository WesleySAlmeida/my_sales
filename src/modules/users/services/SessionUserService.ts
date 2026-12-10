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
    console.log('1. Iniciando autenticação');

    const user = await this.usersRepository.findByEmail(email);

    console.log('2. Usuário encontrado:', !!user);

    if (!user) {
      throw new AppError('Incorrect email/password combination.', 401);
    }

    const passwordConfirmed = await compare(password, user.password);

    console.log('3. Senha válida:', passwordConfirmed);

    if (!passwordConfirmed) {
      throw new AppError('Incorrect email/password combination.', 401);
    }

    console.log('4. Verificando APP_SECRET');

    console.log('APP_SECRET configurada:', !!process.env.APP_SECRET);

    console.log('5. Gerando token JWT');

    const secret = process.env.APP_SECRET;

    if (!secret) {
      throw new Error('APP_SECRET não está configurada!');
    }

    const token = sign({}, secret, {
      subject: String(user.id),
      expiresIn: '1d',
    });

    console.log('6. Token JWT gerado com sucesso!');

    return { user, token };
  }
}
