import { User } from "@modules/users/infra/database/entities/User";

export interface ISessionUser {
  email: string;
  password: string;
}

export interface ISessionResponse {
  user: User;
  token: string;
}

export interface IUpdateProfile {
  user_id: number;
  name: string;
  email: string;
  password: string;
  old_password: string;
}
