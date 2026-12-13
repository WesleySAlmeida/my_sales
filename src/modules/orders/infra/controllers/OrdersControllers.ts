import { Request, Response } from "express";
import { Container } from "typedi";
import ShowOrderService from "@modules/orders/services/ShowOrderService";
import CreateOrderService from "@modules/orders/services/CreateOrderService";
import AppError from "@shared/errors/AppError";
import CustomersRepository from "@modules/customers/infra/database/repositories/CustomersRepository";

export default class OrdersController {
  async show(request: Request, response: Response): Promise<Response> {
    const id = Number(request.params.id);

    const showOrder = Container.get(ShowOrderService);
    const order = await showOrder.execute(id);

    return response.json(order);
  }

  async create(request: Request, response: Response): Promise<Response> {
    const { customer_id, product_id, quantity } = request.body;

    const customerRepository = new CustomersRepository();
    const customer = await customerRepository.findById(Number(customer_id));

    if (!customer) {
      throw new AppError("Customer not found", 404);
    }

    const createOrder = Container.get(CreateOrderService);
    const order = await createOrder.execute({ customer_id, product_id, quantity });

    return response.status(201).json({
      message: "Pedido criado com sucesso!",
      stock_message: "Estoque atualizado com sucesso!",
      order,
    });
  }

}
