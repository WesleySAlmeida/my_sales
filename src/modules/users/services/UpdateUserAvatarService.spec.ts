import AppError from "@shared/errors/AppError";

import fs from "fs";

import FakeUsersRepository from "../domains/repositories/fakes/FakeUsersRepository";

import UpdateUserAvatarService from "./UpdateUserAvatarService";

let updateUserAvatar: UpdateUserAvatarService;
let fakeUsersRepository: FakeUsersRepository;

describe("UpdateUserAvatarService", () => {
  beforeEach(() => {
    jest.restoreAllMocks();

    fakeUsersRepository = new FakeUsersRepository();

    updateUserAvatar = new UpdateUserAvatarService(
      fakeUsersRepository
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should update user avatar", async () => {
    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "hashed-password",
      avatar: "",
    });

    await fakeUsersRepository.save(user);

    const updatedUser = await updateUserAvatar.execute({
      userId: user.id,
      avatarFileName: "new-avatar.png",
    });

    expect(updatedUser.avatar).toBe("new-avatar.png");

    const savedUser =
      await fakeUsersRepository.findById(user.id);

    expect(savedUser?.avatar).toBe("new-avatar.png");
  });

  it("should not update avatar of non-existing user", async () => {
    await expect(
      updateUserAvatar.execute({
        userId: 999,
        avatarFileName: "avatar.png",
      })
    ).rejects.toMatchObject({
      message: "User not found.",
      statusCode: 404,
    });
  });

  it("should delete previous avatar before updating", async () => {
    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "hashed-password",
      avatar: "old-avatar.png",
    });

    await fakeUsersRepository.save(user);

    const statSpy = jest
      .spyOn(fs.promises, "stat")
      .mockResolvedValue({} as any);

    const unlinkSpy = jest
      .spyOn(fs.promises, "unlink")
      .mockResolvedValue(undefined);

    const updatedUser = await updateUserAvatar.execute({
      userId: user.id,
      avatarFileName: "new-avatar.png",
    });

    expect(statSpy).toHaveBeenCalledTimes(1);

    expect(unlinkSpy).toHaveBeenCalledTimes(1);

    expect(updatedUser.avatar).toBe("new-avatar.png");
  });

  it("should update avatar even if previous file does not exist", async () => {
    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "hashed-password",
      avatar: "missing-avatar.png",
    });

    await fakeUsersRepository.save(user);

    jest
      .spyOn(fs.promises, "stat")
      .mockRejectedValue(new Error("File not found"));

    const unlinkSpy = jest.spyOn(
      fs.promises,
      "unlink"
    );

    const updatedUser = await updateUserAvatar.execute({
      userId: user.id,
      avatarFileName: "new-avatar.png",
    });

    expect(updatedUser.avatar).toBe("new-avatar.png");

    expect(unlinkSpy).not.toHaveBeenCalled();
  });

  it("should save updated avatar in repository", async () => {
    const user = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "hashed-password",
      avatar: "",
    });

    await fakeUsersRepository.save(user);

    const saveSpy = jest.spyOn(
      fakeUsersRepository,
      "save"
    );

    await updateUserAvatar.execute({
      userId: user.id,
      avatarFileName: "profile.png",
    });

    expect(saveSpy).toHaveBeenCalledTimes(1);

    expect(saveSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        avatar: "profile.png",
      })
    );
  });
});
