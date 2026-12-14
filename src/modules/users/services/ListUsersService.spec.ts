import FakeUsersRepository from "../domains/repositories/fakes/FakeUsersRepository";

import ListUsersService from "./ListUsersService";

let listUsers: ListUsersService;
let fakeUsersRepository: FakeUsersRepository;

describe("ListUsersService", () => {
  beforeEach(() => {
    fakeUsersRepository = new FakeUsersRepository();

    listUsers = new ListUsersService(
      fakeUsersRepository
    );
  });

  it("should list all users", async () => {
    const user1 = fakeUsersRepository.create({
      name: "Wesley",
      email: "wesley@gmail.com",
      password: "hashed-password",
    });

    const user2 = fakeUsersRepository.create({
      name: "Maria",
      email: "maria@gmail.com",
      password: "hashed-password",
    });

    await fakeUsersRepository.save(user1);
    await fakeUsersRepository.save(user2);

    const users = await listUsers.execute();

    expect(users).toHaveLength(2);

    expect(users[0].name).toBe("Wesley");

    expect(users[1].name).toBe("Maria");
  });

  it("should return an empty list when no users exist", async () => {
    const users = await listUsers.execute();

    expect(users).toHaveLength(0);

    expect(users).toEqual([]);
  });
});
