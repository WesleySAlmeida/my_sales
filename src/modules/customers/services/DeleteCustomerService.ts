import AppError from "@shared/errors/AppError";
import { Customer } from "../infra/database/entities/Customer";
import { ICustomersRepository } from "../domains/repositories/ICustomersRepositories";
import { inject, injectable } from "tsyringe";

interface IDeleteCustomer {
  id: number;
}
@injectable()
export default class DeleteCustomerService {
  constructor(
    @inject('CustomersRepository')
    private readonly customerRepository: ICustomersRepository) {}

  async execute({id}: IDeleteCustomer): Promise<void> {
    const customer = await this.customerRepository.findById(id);

    if(!customer) {
      throw new AppError('Customer not found', 404);
    }

    await  this.customerRepository.remove(customer);
  }
}
