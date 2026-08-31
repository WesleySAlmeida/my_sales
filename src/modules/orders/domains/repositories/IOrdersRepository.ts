import { ICreateOrder, ICreateSingleOrder } from "../models/ICreateOrder";
import { Order } from "../../infra/database/entities/Order";

export interface IOrdersRepository {
  findById(id: number): Promise<Order | null>;
  create(data: ICreateOrder): Promise<Order>;
  createSingle(data: ICreateSingleOrder): Promise<Order>; // <-- adicionar aqui
  save(order: Order): Promise<Order>;
  remove(order: Order): Promise<void>;
}
