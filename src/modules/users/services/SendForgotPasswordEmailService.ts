import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { IUsersRepository } from "../domains/repositories/IUsersRepository";
import { IUserTokensRepository } from "../domains/repositories/IUserTokensRepository";
import { sendEmail } from "@config/email";

interface IForgotPassword {
  email: string;
}

@Service()
export default class SendForgotPasswordEmailService {
  constructor(
    @Inject("UsersRepository")
    private readonly usersRepository: IUsersRepository,

    @Inject("UserTokensRepository")
    private readonly userTokensRepository: IUserTokensRepository
  ) {}

  async execute({ email }: IForgotPassword): Promise<void> {
    const user = await this.usersRepository.findByEmail(email);

    if (!user) {
      throw new AppError("User not found", 404);
    }

    const token = await this.userTokensRepository.generate(user.id);

    await sendEmail({
      to: email,
      subject: "My Sales Recovery Password",
      body: `
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; }
            </style>
          </head>
          <body>
            <h1>Verificação de Redefinição de Senha</h1>
            <h3>Caro ${user.name},</h3>
            <p>Recupere sua senha com este token: ${token?.token}</p>
          </body>
        </html>
      `,
    });
  }
}
