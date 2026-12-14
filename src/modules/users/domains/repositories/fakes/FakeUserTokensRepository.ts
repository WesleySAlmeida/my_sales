import { randomUUID } from "crypto";

import UserToken from "../../../infra/database/entities/UserToken";

import { IUserTokensRepository } from "../IUserTokensRepository";

export default class FakeUserTokensRepository
  implements IUserTokensRepository {

  private userTokens: UserToken[] = [];

  private nextId = 1;


  public async findByToken(
    token: string
  ): Promise<UserToken | null> {

    const findToken = this.userTokens.find(
      userToken => userToken.token === token
    );

    return findToken || null;
  }


  public async generate(
    user_id: number
  ): Promise<UserToken> {

    const userToken = new UserToken();

    userToken.id = String(this.nextId++);

    userToken.user_id = user_id;

    userToken.token = randomUUID();

    userToken.created_at = new Date();

    userToken.updated_at = new Date();

    this.userTokens.push(userToken);

    return userToken;
  }
}
