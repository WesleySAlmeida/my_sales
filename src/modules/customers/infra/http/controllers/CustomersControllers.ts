import { Request, Response } from "express";
import ListCustomersService from "@modules/customers/services/ListCustomersService";
import ShowCustomerService from "@modules/customers/services/ShowCustomerService";
import CreateCustomerService from "@modules/customers/services/CreateCustomerService";
import UpdateCustomerService from "@modules/customers/services/UpdateCustomerService";
import DeleteCustomerService from "@modules/customers/services/DeleteCustomerService";
import CustomersRepository from "../../database/repositories/CustomerRepositories";
import { container } from "tsyringe";

export default class CustomersControllers {
  async index(request: Request, response: Response): Promise<Response> {
    const page = parseInt(request.query.page as string) || 1;
    const limit = parseInt(request.query.limit as string) || 10;
    const customerRepository = new CustomersRepository();
    const listCustomers = new ListCustomersService(customerRepository);
    const customer = await listCustomers.execute(page, limit);
    return response.json(customer);
  }

  async show(request: Request, response: Response): Promise<Response> {
    const id = Number(request.params.id);

    const customerRepository = new CustomersRepository();
    const showCustomer = new ShowCustomerService(customerRepository);

    const customer = await showCustomer.execute({ id });

    return response.json(customer);
  }

  async create(request: Request, response: Response): Promise<Response> {
    const { email, name } = request.body;

    const createCustomer = container.resolve(CreateCustomerService);

    const customer = await createCustomer.execute({email, name});

    return response.json(customer);
  }

  async update(request: Request, response: Response): Promise<Response> {
    const {name, email} = request.body;
    const id = Number(request.params.id);

    const customerRepository = new CustomersRepository();
    const updateCustomer = new UpdateCustomerService(customerRepository);
    const customer = await updateCustomer.execute({id, name, email})

    return response.json(customer);
  }

  async delete(request: Request, response: Response): Promise<Response> {
    const id = Number(request.params.id)

    const customerRepository = new CustomersRepository();
    const deleteCustomer = new DeleteCustomerService(customerRepository);

    await deleteCustomer.execute({id});

    return response.status(204).json([]);
  }
}
