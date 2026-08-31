import UserToken from "../../infra/database/entities/UserToken";

export interface IUserTokensRepository {
  findByToken(token: string): Promise<UserToken | null>;
  generate(user_id: number): Promise<UserToken | undefined>;
}
