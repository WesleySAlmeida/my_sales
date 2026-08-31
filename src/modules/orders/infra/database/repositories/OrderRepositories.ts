import { AppDataSource } from "@shared/infra/typeorm/data-source";
import { Order } from "../entities/Order";
import { IOrdersRepository } from "@modules/orders/domains/repositories/IOrdersRepository";
import { ICreateOrder, ICreateSingleOrder } from "@modules/orders/domains/models/ICreateOrder";
import { Repository } from "typeorm";

export default class OrdersRepository implements IOrdersRepository {
  private ormRepository: Repository<Order>;

  constructor() {
    this.ormRepository = AppDataSource.getRepository(Order);
  }

  async findById(id: number): Promise<Order | null> {
    return this.ormRepository.findOne({
      where: { id },
      relations: { order_products: true, customer: true },
    });
  }

  // Criar pedido múltiplo
  async create({ customer, products }: ICreateOrder): Promise<Order> {
    const order = this.ormRepository.create({
      customer,
      order_products: products,
    });
    await this.ormRepository.save(order);
    return order;
  }

  // Criar pedido simples
  // OrdersRepository.ts
  async createSingle({ customer_id, product_id, quantity }: ICreateSingleOrder): Promise<Order> {
    const order = this.ormRepository.create({
      customer: { id: customer_id } as any,
      order_products: [{ product_id, quantity }],
    });

    await this.ormRepository.save(order);
    return order;
  }


  async save(order: Order): Promise<Order> {
    await this.ormRepository.save(order);
    return order;
  }

  async remove(order: Order): Promise<void> {
    await this.ormRepository.remove(order);
  }
}
