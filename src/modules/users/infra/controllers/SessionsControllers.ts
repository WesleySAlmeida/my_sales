import { Request, Response } from "express";
import { Container } from "typedi";
import SessionUserService from "@modules/users/services/SessionUserService";

export default class SessionsControllers {
  async create(request: Request, response: Response): Promise<Response> {
    const { email, password } = request.body;

    const createSession = Container.get(SessionUserService);

    const userToken = await createSession.execute({
      email,
      password,
    });

    return response.json(userToken);
  }
}
