import { Request, Response } from "express";
import { Container } from "typedi";
import UpdateUserAvatarService from "@modules/users/services/UpdateUserAvatarService";

export default class UpdateAvatarControllers {
  async update(request: Request, response: Response): Promise<Response> {
    const updateUserAvatar = Container.get(UpdateUserAvatarService);

    const user = await updateUserAvatar.execute({
      userId: Number(request.user.id),
      avatarFileName: request.file?.filename as string,
    });

    return response.json(user);
  }
}
