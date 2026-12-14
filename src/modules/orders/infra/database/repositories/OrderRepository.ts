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
import RedisCache from "@shared/cache/RedisCache";

import { Repository } from "typeorm";

const PRODUCTS_CACHE_KEY = "api-mysales-PRODUCT-LIST";

export default class OrdersRepository implements IOrdersRepository {
  private ormRepository: Repository<Order>;

  constructor() {
    this.ormRepository = AppDataSource.getRepository(Order);
  }

  // Buscar pedido pelo ID
  async findById(id: number): Promise<Order | null> {
    return this.ormRepository.findOne({
      where: { id },
      relations: {
        order_products: true,
        customer: true,
      },
    });
  }

  // Criar pedido múltiplo
  async create({
    customer,
    products,
  }: ICreateOrder): Promise<Order> {
    const order = this.ormRepository.create({
      customer,

      order_products: products.map((item) => ({
        product: {
          id: String(item.product_id),
        },
        price: item.price,
        quantity: item.quantity,
      })),
    });

    return this.ormRepository.save(order);
  }

  // Criar pedido simples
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


    const completedOrder = await AppDataSource.transaction(
      async (manager) => {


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
          product,
          price: product.price,
          quantity,
        });

        await manager.save(OrdersProducts, orderProduct);


        product.quantity = Number(product.quantity) - quantity;

        await manager.save(Product, product);


        const result = await manager.findOne(Order, {
          where: {
            id: savedOrder.id,
          },
          relations: {
            customer: true,
            order_products: true,
          },
        });

        if (!result) {
          throw new Error("Order could not be retrieved");
        }

        return result;
      }
    );

    try {
      const redisCache = new RedisCache();

      await redisCache.invalidate(PRODUCTS_CACHE_KEY);

    } catch (error) {
      console.error(
        "Pedido salvo, mas houve falha ao invalidar o cache:",
        error
      );
    }


    return completedOrder;
  }


  async save(order: Order): Promise<Order> {
    return this.ormRepository.save(order);
  }


  async remove(order: Order): Promise<void> {
    await this.ormRepository.remove(order);
  }
}
