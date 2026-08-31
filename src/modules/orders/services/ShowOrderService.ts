import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { Order } from "../infra/database/entities/Order";
import { IOrdersRepository } from "../domains/repositories/IOrdersRepository";

@Service()
export default class ShowOrderService {
  constructor(
    @Inject("OrdersRepository")
    private readonly orderRepository: IOrdersRepository
  ) {}

  async execute(id: number): Promise<Order> {
    const order = await this.orderRepository.findById(id);

    if (!order) {
      throw new AppError("Order not found", 404);
    }

    return order;
  }
}
