import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { Order } from "../infra/database/entities/Order";
import { ICreateSingleOrder } from "../domains/models/ICreateOrder";
import { IOrdersRepository } from "../domains/repositories/IOrdersRepository";

@Service()
export default class CreateOrderService {
  constructor(
    @Inject("OrdersRepository")
    private readonly orderRepository: IOrdersRepository
  ) {}

  async execute({ customer_id, product_id, quantity }: ICreateSingleOrder): Promise<Order> {
    if (quantity <= 0) {
      throw new AppError("Quantity must be greater than zero", 400);
    }

    const order = await this.orderRepository.createSingle({
      customer_id,
      product_id,
      quantity,
    });

    return order;
  }
}
