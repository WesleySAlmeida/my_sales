import { Order } from '../../../infra/database/entities/Order';

import { IOrdersRepository } from '../IOrdersRepository';

import { ICreateOrder, ICreateSingleOrder } from "../../models/ICreateOrder";

export default class FakeOrdersRepository implements IOrdersRepository {
  private orders: Order[] = [];

  async findById(id: number): Promise<Order | null> {
    const order = this.orders.find(
      order => order.id === id
    );

    return order || null;
  }

  async createSingle({
    customer_id,
    product_id,
    quantity,
  }: ICreateSingleOrder): Promise<Order> {
    const order = new Order();

    order.id = this.orders.length + 1;

    order.customer = {
      id: Number(customer_id),
    } as Order["customer"];

    order.order_products = [
      {
        product_id: Number(product_id),
        quantity,
        price: 10,
      } as Order["order_products"][number],
    ];

    this.orders.push(order);

    return order;
  }

  async create({
    customer,
    products,
  }: ICreateOrder): Promise<Order> {
    const order = new Order();

    order.id = this.orders.length + 1;
    order.customer = customer;

    order.order_products = products.map(item => ({
      product_id: Number(item.product_id),
      quantity: item.quantity,
      price: item.price,
    } as Order["order_products"][number]));

    this.orders.push(order);

    return order;
  }

  async save(order: Order): Promise<Order> {
    const index = this.orders.findIndex(
      item => item.id === order.id
    );

    if (index !== -1) {
      this.orders[index] = order;
    } else {
      this.orders.push(order);
    }

    return order;
  }

  async remove(order: Order): Promise<void> {
    this.orders = this.orders.filter(
      item => item.id !== order.id
    );
  }
}
