import AppError from "@shared/errors/AppError";

import { hash, compare } from "bcrypt";

import FakeUsersRepository from "../domains/repositories/fakes/FakeUsersRepository";

import UpdatedProfileService from "./UpdatedProfileService";

let updateProfile: UpdatedProfileService;
let fakeUsersRepository: FakeUsersRepository;

describe("UpdatedProfileService", () => {
  beforeEach(() => {
    fakeUsersRepository = new FakeUsersRepository();

    updateProfile = new UpdatedProfileService(
      fakeUsersRepository
    );
  });

  async function createTestUser() {
    const hashedPassword = await hash("123456", 10);

    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: hashedPassword,
    });

    await fakeUsersRepository.save(user);

    return user;
  }

  it("should update user name and email", async () => {
    const user = await createTestUser();

    const updatedUser = await updateProfile.execute({
      user_id: user.id,
      name: "Wesley Updated",
      email: "wesleyupdated@gmail.com",
      password: "",
      old_password: "",
    });

    expect(updatedUser.name).toBe("Wesley Updated");

    expect(updatedUser.email).toBe(
      "wesleyupdated@gmail.com"
    );
  });

  it("should not update a non-existing user", async () => {
    await expect(
      updateProfile.execute({
        user_id: 999,
        name: "Unknown",
        email: "unknown@gmail.com",
        password: "",
        old_password: "",
      })
    ).rejects.toMatchObject({
      message: "User not found",
      statusCode: 404,
    });
  });

  it("should not update email already used by another user", async () => {
    const user = await createTestUser();

    const anotherUser = fakeUsersRepository.create({
      name: "Maria",
      email: "maria@gmail.com",
      password: "hashed-password",
    });

    await fakeUsersRepository.save(anotherUser);

    await expect(
      updateProfile.execute({
        user_id: user.id,
        name: "Wesley",
        email: "maria@gmail.com",
        password: "",
        old_password: "",
      })
    ).rejects.toMatchObject({
      message: "There is already one user with this email",
      statusCode: 409,
    });
  });

  it("should update profile keeping the same email", async () => {
    const user = await createTestUser();

    const updatedUser = await updateProfile.execute({
      user_id: user.id,
      name: "Wesley Updated",
      email: "wesley@gmail.com",
      password: "",
      old_password: "",
    });

    expect(updatedUser.email).toBe("wesley@gmail.com");

    expect(updatedUser.name).toBe("Wesley Updated");
  });

  it("should not update password without old password", async () => {
    const user = await createTestUser();

    await expect(
      updateProfile.execute({
        user_id: user.id,
        name: "",
        email: "",
        password: "new-password",
        old_password: "",
      })
    ).rejects.toMatchObject({
      message: "Old password is required.",
    });
  });

  it("should not update password with incorrect old password", async () => {
    const user = await createTestUser();

    await expect(
      updateProfile.execute({
        user_id: user.id,
        name: "",
        email: "",
        password: "new-password",
        old_password: "wrong-password",
      })
    ).rejects.toMatchObject({
      message: "Old password does not match",
    });
  });

  it("should update password with correct old password", async () => {
    const user = await createTestUser();

    const updatedUser = await updateProfile.execute({
      user_id: user.id,
      name: "",
      email: "",
      password: "new-password",
      old_password: "123456",
    });

    expect(updatedUser.password).not.toBe("new-password");

    const passwordMatches = await compare(
      "new-password",
      updatedUser.password
    );

    expect(passwordMatches).toBe(true);
  });
});
