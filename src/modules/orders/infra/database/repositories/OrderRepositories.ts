import { AppDataSource } from "@shared/infra/typeorm/data-source";
import { Order } from "../entities/Order";
import { Customer } from "@modules/customers/infra/database/entities/Customer";
import { OrdersProducts } from "../entities/OrderProducts";

interface ICreateOrder {
  customer: Customer,
  products: ICreateOrderProducts[]
}

interface ICreateOrderProducts {
  product_id: string;
  quantity: number;
  price: number;
}

export const orderRepositories = AppDataSource.getRepository(Order).extend({
  async findById(id: number): Promise<Order | null> {
    const order = await this.findOne({
      where: { id },
      relations: {
        order_products: true,
        customer: true,
      },
    });
    return order;
  },

  async createOrder({customer, products}: ICreateOrder): Promise<Order> {
    const order = this.create({
      customer,
      order_products: products
    });

    await this.save(order);

    return order;
  }
})
