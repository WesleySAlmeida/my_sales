import { Request, Response } from "express";
import { Container } from "typedi";
import SendForgotPasswordEmailService from "@modules/users/services/SendForgotPasswordEmailService";

export default class ForgotPasswordController {
  async create(request: Request, response: Response): Promise<Response> {
    const { email } = request.body;

    const sendForgotPasswordEmailService = Container.get(SendForgotPasswordEmailService);

    await sendForgotPasswordEmailService.execute({ email });

    return response.status(204).json();
  }
}
