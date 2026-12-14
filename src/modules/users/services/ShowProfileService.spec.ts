import AppError from "@shared/errors/AppError";

import FakeUsersRepository from "../domains/repositories/fakes/FakeUsersRepository";

import ShowProfileService from "./ShowProfileService";

let showProfile: ShowProfileService;
let fakeUsersRepository: FakeUsersRepository;

describe("ShowProfileService", () => {
  beforeEach(() => {
    fakeUsersRepository = new FakeUsersRepository();

    showProfile = new ShowProfileService(
      fakeUsersRepository
    );
  });

  it("should show an existing user profile", async () => {
    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "hashed-password",
    });

    await fakeUsersRepository.save(user);

    const profile = await showProfile.execute({
      user_id: user.id,
    });

    expect(profile).toHaveProperty("id");

    expect(profile.id).toBe(user.id);

    expect(profile.name).toBe("Wesley");

    expect(profile.email).toBe("wesley@gmail.com");
  });

  it("should not show a non-existing user profile", async () => {
    await expect(
      showProfile.execute({
        user_id: 999,
      })
    ).rejects.toBeInstanceOf(AppError);
  });

  it("should return 404 when user does not exist", async () => {
    await expect(
      showProfile.execute({
        user_id: 999,
      })
    ).rejects.toMatchObject({
      message: "User not found",
      statusCode: 404,
    });
  });
});
