import { Request, Response } from "express";
import { Container } from "typedi";
import ListCustomersService from "@modules/customers/services/ListCustomersService";
import ShowCustomerService from "@modules/customers/services/ShowCustomerService";
import CreateCustomerService from "@modules/customers/services/CreateCustomerService";
import UpdateCustomerService from "@modules/customers/services/UpdateCustomerService";
import DeleteCustomerService from "@modules/customers/services/DeleteCustomerService";

export default class CustomersController {
  async index(request: Request, response: Response): Promise<Response> {
    const page = parseInt(request.query.page as string) || 1;
    const limit = parseInt(request.query.limit as string) || 10;

    const listCustomers = Container.get(ListCustomersService);
    const customers = await listCustomers.execute(page, limit);

    return response.json(customers);
  }

  async show(request: Request, response: Response): Promise<Response> {
    const id = Number(request.params.id);

    const showCustomer = Container.get(ShowCustomerService);
    const customer = await showCustomer.execute({ id });

    return response.json(customer);
  }

  async create(request: Request, response: Response): Promise<Response> {
    const { email, name } = request.body;

    const createCustomer = Container.get(CreateCustomerService);
    const customer = await createCustomer.execute({ email, name });

    return response.json(customer);
  }

  async update(request: Request, response: Response): Promise<Response> {
    const { name, email } = request.body;
    const id = Number(request.params.id);

    const updateCustomer = Container.get(UpdateCustomerService);
    const customer = await updateCustomer.execute({ id, name, email });

    return response.json(customer);
  }

  async delete(request: Request, response: Response): Promise<Response> {
    const id = Number(request.params.id);

    const deleteCustomer = Container.get(DeleteCustomerService);
    await deleteCustomer.execute({ id });

    return response.status(204).json([]);
  }
}
