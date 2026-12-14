import { AppDataSource } from "@shared/infra/typeorm/data-source";

import { Order } from "../entities/Order";

import { OrdersProducts } from "../entities/OrderProducts";

import { Product } from "@modules/products/infra/database/entities/Product";

import { IOrdersRepository } from "@modules/orders/domains/repositories/IOrdersRepository";

import {
  ICreateOrder,
  ICreateSingleOrder,
} from "@modules/orders/domains/models/ICreateOrder";

import AppError from "@shared/errors/AppError";

import { Repository } from "typeorm";

export default class OrdersRepository implements IOrdersRepository {
  private ormRepository: Repository<Order>;

  constructor() {
    this.ormRepository = AppDataSource.getRepository(Order);
  }


  async findById(id: number): Promise<Order | null> {
    return this.ormRepository.findOne({
      where: { id },
      relations: {
        order_products: true,
        customer: true,
      },
    });
  }


  async create({
    customer,
    products,
  }: ICreateOrder): Promise<Order> {
    const order = this.ormRepository.create({
      customer,
      order_products: products,
    });

    return this.ormRepository.save(order);
  }


  async createSingle({
    customer_id,
    product_id,
    quantity,
  }: ICreateSingleOrder): Promise<Order> {

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new AppError(
        "Quantity must be a positive integer",
        400
      );
    }

    return AppDataSource.transaction(async (manager) => {


      const product = await manager
        .getRepository(Product)
        .createQueryBuilder("product")
        .setLock("pessimistic_write")
        .where("product.id = :id", {
          id: product_id,
        })
        .getOne();



      if (!product) {
        throw new AppError("Product not found", 404);
      }



      if (
        product.price === null ||
        product.price === undefined ||
        !Number.isFinite(Number(product.price)) ||
        Number(product.price) < 0
      ) {
        throw new AppError(
          "Product has an invalid price",
          400
        );
      }



      if (Number(product.quantity) < quantity) {
        throw new AppError(
          "Insufficient product stock",
          400
        );
      }


      const order = manager.create(Order, {
        customer: {
          id: Number(customer_id),
        },
      });

      const savedOrder = await manager.save(Order, order);




      const orderProduct = manager.create(OrdersProducts, {
        order: savedOrder,
        product: product,
        price: product.price,
        quantity: quantity,
      });




      await manager.save(OrdersProducts, orderProduct);




      product.quantity = Number(product.quantity) - quantity;

      await manager.save(Product, product);




      const completedOrder = await manager.findOne(Order, {
        where: {
          id: savedOrder.id,
        },
        relations: {
          customer: true,
          order_products: true,
        },
      });

      if (!completedOrder) {
        throw new Error("Order could not be retrieved");
      }


      return completedOrder;
    });
  }


  async save(order: Order): Promise<Order> {
    return this.ormRepository.save(order);
  }


  async remove(order: Order): Promise<void> {
    await this.ormRepository.remove(order);
  }
}
