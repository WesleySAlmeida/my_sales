import AppError from "@shared/errors/AppError";

import { hash } from "bcrypt";

import { verify } from "jsonwebtoken";

import FakeUsersRepository from "../domains/repositories/fakes/FakeUsersRepository";

import SessionUserService from "./SessionUserService";

let sessionUser: SessionUserService;

let fakeUsersRepository: FakeUsersRepository;

const originalSecret = process.env.APP_SECRET;

describe("SessionUserService", () => {
  beforeEach(() => {
    fakeUsersRepository = new FakeUsersRepository();

    sessionUser = new SessionUserService(
      fakeUsersRepository
    );

    process.env.APP_SECRET = "test-secret-for-jwt";
  });

  afterAll(() => {
    if (originalSecret === undefined) {
      delete process.env.APP_SECRET;
    } else {
      process.env.APP_SECRET = originalSecret;
    }
  });

  it("should authenticate a user with valid credentials", async () => {
    const password = await hash("123456", 10);

    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password,
    });

    await fakeUsersRepository.save(user);

    const response = await sessionUser.execute({
      email: "wesley@gmail.com",
      password: "123456",
    });

    expect(response).toHaveProperty("token");

    expect(response.user.id).toBe(user.id);

    expect(response.user.email).toBe(user.email);
  });

  it("should not authenticate a non-existing user", async () => {
    await expect(
      sessionUser.execute({
        email: "unknown@gmail.com",
        password: "123456",
      })
    ).rejects.toMatchObject({
      message: "Incorrect email/password combination.",
      statusCode: 401,
    });
  });

  it("should not authenticate with incorrect password", async () => {
    const password = await hash("123456", 10);

    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password,
    });

    await fakeUsersRepository.save(user);

    await expect(
      sessionUser.execute({
        email: "wesley@gmail.com",
        password: "wrong-password",
      })
    ).rejects.toBeInstanceOf(AppError);
  });

  it("should generate a valid JWT token", async () => {
    const password = await hash("123456", 10);

    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password,
    });

    await fakeUsersRepository.save(user);

    const response = await sessionUser.execute({
      email: "wesley@gmail.com",
      password: "123456",
    });

    const decoded = verify(
      response.token,
      process.env.APP_SECRET!
    );

    expect(decoded).toHaveProperty(
      "sub",
      String(user.id)
    );
  });

  it("should not generate JWT without APP_SECRET", async () => {
    const password = await hash("123456", 10);

    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password,
    });

    await fakeUsersRepository.save(user);

    delete process.env.APP_SECRET;

    await expect(
      sessionUser.execute({
        email: "wesley@gmail.com",
        password: "123456",
      })
    ).rejects.toThrow(
      "APP_SECRET não está configurada!"
    );
  });
});
