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
      order_products: products,
    });

    return this.ormRepository.save(order);
  }

  // Criar pedido simples
  async createSingle({
    customer_id,
    product_id,
    quantity,
  }: ICreateSingleOrder): Promise<Order> {

    console.log("=================================");
    console.log("NOVA VERSÃO DO CREATE SINGLE");
    console.log("=================================");

    console.log("Cliente:", customer_id);
    console.log("Produto:", product_id);
    console.log("Quantidade:", quantity);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new AppError(
        "Quantity must be a positive integer",
        400
      );
    }

    return AppDataSource.transaction(async (manager) => {

      // 1. Buscar produto com bloqueio de escrita
      const product = await manager
        .getRepository(Product)
        .createQueryBuilder("product")
        .setLock("pessimistic_write")
        .where("product.id = :id", {
          id: product_id,
        })
        .getOne();

      console.log("1. Produto encontrado:", product?.name);

      if (!product) {
        throw new AppError("Product not found", 404);
      }

      // 2. Verificar preço
      console.log("2. Preço original:", product.price);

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

      // 3. Verificar estoque
      console.log("3. Estoque disponível:", product.quantity);

      if (Number(product.quantity) < quantity) {
        throw new AppError(
          "Insufficient product stock",
          400
        );
      }

      // 4. Criar pedido sem itens inicialmente
      const order = manager.create(Order, {
        customer: {
          id: Number(customer_id),
        },
      });

      const savedOrder = await manager.save(Order, order);

      console.log("4. Pedido criado:", savedOrder.id);

      // 5. Criar item com preço explícito
      const orderProduct = manager.create(OrdersProducts, {
        order: savedOrder,
        product: product,
        price: product.price,
        quantity: quantity,
      });

      console.log("========== DEBUG ORDER ==========");

      console.log("Preço original:", product.price);

      console.log("Preço enviado ao pedido:", orderProduct.price);

      console.log("Quantidade:", orderProduct.quantity);

      console.log("=================================");

      // 6. Salvar item
      await manager.save(OrdersProducts, orderProduct);

      console.log("5. Item do pedido salvo com sucesso!");

      // 7. Atualizar estoque
      product.quantity = Number(product.quantity) - quantity;

      await manager.save(Product, product);

      console.log("6. Estoque atualizado:", product.quantity);

      // 8. Retornar pedido com relacionamentos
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

      console.log("7. Pedido finalizado com sucesso!");

      return completedOrder;
    });
  }

  // Salvar pedido
  async save(order: Order): Promise<Order> {
    return this.ormRepository.save(order);
  }

  // Remover pedido
  async remove(order: Order): Promise<void> {
    await this.ormRepository.remove(order);
  }
}
