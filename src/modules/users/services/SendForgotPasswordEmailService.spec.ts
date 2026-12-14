import AppError from "@shared/errors/AppError";

import FakeUsersRepository from "../domains/repositories/fakes/FakeUsersRepository";

import FakeUserTokensRepository from "../domains/repositories/fakes/FakeUserTokensRepository";

import SendForgotPasswordEmailService from "./SendForgotPasswordEmailService";

import { sendEmail } from "@config/email";

// Simular envio de e-mail
jest.mock("@config/email", () => ({
  sendEmail: jest.fn(),
}));

let sendForgotPasswordEmail: SendForgotPasswordEmailService;

let fakeUsersRepository: FakeUsersRepository;

let fakeUserTokensRepository: FakeUserTokensRepository;

const mockedSendEmail = sendEmail as jest.MockedFunction<
  typeof sendEmail
>;

describe("SendForgotPasswordEmailService", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    fakeUsersRepository = new FakeUsersRepository();

    fakeUserTokensRepository = new FakeUserTokensRepository();

    sendForgotPasswordEmail = new SendForgotPasswordEmailService(
      fakeUsersRepository,
      fakeUserTokensRepository
    );

    mockedSendEmail.mockResolvedValue(undefined as never);
  });

  it("should send a recovery email to an existing user", async () => {
    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "hashed-password",
    });

    await fakeUsersRepository.save(user);

    await sendForgotPasswordEmail.execute({
      email: user.email,
    });

    expect(mockedSendEmail).toHaveBeenCalledTimes(1);

    expect(mockedSendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "wesley@gmail.com",
        subject: "My Sales Recovery Password",
      })
    );
  });

  it("should not send recovery email to a non-existing user", async () => {
    await expect(
      sendForgotPasswordEmail.execute({
        email: "unknown@gmail.com",
      })
    ).rejects.toMatchObject({
      message: "User not found",
      statusCode: 404,
    });

    expect(mockedSendEmail).not.toHaveBeenCalled();
  });

  it("should generate a recovery token", async () => {
    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "hashed-password",
    });

    await fakeUsersRepository.save(user);

    const generateSpy = jest.spyOn(
      fakeUserTokensRepository,
      "generate"
    );

    await sendForgotPasswordEmail.execute({
      email: user.email,
    });

    expect(generateSpy).toHaveBeenCalledWith(user.id);

    expect(generateSpy).toHaveBeenCalledTimes(1);
  });

  it("should include the recovery token in the email", async () => {
    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "hashed-password",
    });

    await fakeUsersRepository.save(user);

    const generateSpy = jest.spyOn(
      fakeUserTokensRepository,
      "generate"
    );

    await sendForgotPasswordEmail.execute({
      email: user.email,
    });

    const generatedToken = await generateSpy.mock.results[0].value;

    expect(mockedSendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: user.email,
        body: expect.stringContaining(generatedToken.token),
      })
    );
  });
});
