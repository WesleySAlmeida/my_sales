import { Request, Response } from "express";
import { Container } from "typedi";
import CreateUserService from "@modules/users/services/CreateUserService";
import ListUsersService from "@modules/users/services/ListUsersService";
import { instanceToInstance } from "class-transformer";

export default class UsersControllers {
  async index(request: Request, response: Response): Promise<Response> {
    const listUsersService = Container.get(ListUsersService);
    const users = await listUsersService.execute();
    return response.json(instanceToInstance(users));
  }

  async create(request: Request, response: Response): Promise<Response> {
    const { name, email, password } = request.body;

    const createUserService = Container.get(CreateUserService);
    const user = await createUserService.execute({ name, email, password });

    return response.json(instanceToInstance(user));
  }
}
