import AppError from "@shared/errors/AppError";
import { compare } from "bcrypt";

import FakeUsersRepository from "../domains/repositories/fakes/FakeUsersRepository";

import FakeUserTokensRepository from "../domains/repositories/fakes/FakeUserTokensRepository";

import ResetPasswordService from "./ResetPasswordService";

let resetPassword: ResetPasswordService;

let fakeUsersRepository: FakeUsersRepository;

let fakeUserTokensRepository: FakeUserTokensRepository;

describe("ResetPasswordService", () => {
  beforeEach(() => {
    fakeUsersRepository = new FakeUsersRepository();

    fakeUserTokensRepository = new FakeUserTokensRepository();

    resetPassword = new ResetPasswordService(
      fakeUsersRepository,
      fakeUserTokensRepository
    );
  });

  it("should reset user password", async () => {
    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "old-password",
    });

    await fakeUsersRepository.save(user);

    const userToken =
      await fakeUserTokensRepository.generate(user.id);

    await resetPassword.execute({
      token: userToken.token,
      password: "new-password",
    });

    const updatedUser =
      await fakeUsersRepository.findById(user.id);

    expect(updatedUser).not.toBeNull();

    const passwordMatches = await compare(
      "new-password",
      updatedUser!.password
    );

    expect(passwordMatches).toBe(true);
  });

  it("should not reset password with invalid token", async () => {
    await expect(
      resetPassword.execute({
        token: "invalid-token",
        password: "new-password",
      })
    ).rejects.toMatchObject({
      message: "User token does not exist",
      statusCode: 404,
    });
  });

  it("should not reset password when user does not exist", async () => {
    const userToken =
      await fakeUserTokensRepository.generate(999);

    await expect(
      resetPassword.execute({
        token: userToken.token,
        password: "new-password",
      })
    ).rejects.toMatchObject({
      message: "User does not exist",
      statusCode: 404,
    });
  });

  it("should not reset password with expired token", async () => {
    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "old-password",
    });

    await fakeUsersRepository.save(user);

    const userToken =
      await fakeUserTokensRepository.generate(user.id);

    // Simular token criado há três horas
    userToken.created_at = new Date(
      Date.now() - 3 * 60 * 60 * 1000
    );

    await expect(
      resetPassword.execute({
        token: userToken.token,
        password: "new-password",
      })
    ).rejects.toMatchObject({
      message: "Token expired",
      statusCode: 401,
    });
  });

  it("should save the new encrypted password", async () => {
    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "old-password",
    });

    await fakeUsersRepository.save(user);

    const userToken =
      await fakeUserTokensRepository.generate(user.id);

    await resetPassword.execute({
      token: userToken.token,
      password: "new-password",
    });

    const savedUser =
      await fakeUsersRepository.findById(user.id);

    expect(savedUser?.password).not.toBe("new-password");

    expect(
      await compare("new-password", savedUser!.password)
    ).toBe(true);
  });
});
