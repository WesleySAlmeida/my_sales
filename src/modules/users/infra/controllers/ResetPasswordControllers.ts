import { Request, Response } from "express";
import { Container } from "typedi";
import ResetPasswordService from "@modules/users/services/ResetPasswordService";

export default class ResetPasswordController {
  async create(request: Request, response: Response): Promise<Response> {
    const { password, token } = request.body;

    const resetPassword = Container.get(ResetPasswordService);

    await resetPassword.execute({
      password,
      token,
    });

    return response.status(204).json();
  }
}
