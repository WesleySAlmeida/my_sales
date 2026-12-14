import AppError from "@shared/errors/AppError";
import bcrypt from "bcrypt";

import FakeUsersRepository from "../domains/repositories/fakes/FakeUsersRepository";

import CreateUserService from "./CreateUserService";

let createUser: CreateUserService;
let fakeUsersRepository: FakeUsersRepository;

describe("CreateUserService", () => {
  beforeEach(() => {
    fakeUsersRepository = new FakeUsersRepository();

    createUser = new CreateUserService(
      fakeUsersRepository
    );
  });

  it("should create a new user", async () => {
    const user = await createUser.execute({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "123456",
    });

    expect(user).toHaveProperty("id");

    expect(user.name).toBe("Wesley");

    expect(user.email).toBe("wesley@gmail.com");
  });

  it("should encrypt user password", async () => {
    const user = await createUser.execute({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "123456",
    });

    expect(user.password).not.toBe("123456");

    const passwordMatches = await bcrypt.compare(
      "123456",
      user.password
    );

    expect(passwordMatches).toBe(true);
  });

  it("should not create a user with duplicated email", async () => {
    await createUser.execute({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "123456",
    });

    await expect(
      createUser.execute({
        name: "Outro usuário",
        email: "wesley@gmail.com",
        password: "654321",
      })
    ).rejects.toMatchObject({
      message: "Email address already used",
      statusCode: 409,
    });
  });

  it("should save user in repository", async () => {
    const user = await createUser.execute({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "123456",
    });

    const savedUser =
      await fakeUsersRepository.findByEmail(
        "wesley@gmail.com"
      );

    expect(savedUser).not.toBeNull();

    expect(savedUser?.id).toBe(user.id);
  });
});
