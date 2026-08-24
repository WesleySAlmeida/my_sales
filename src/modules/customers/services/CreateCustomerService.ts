import AppError from "@shared/errors/AppError";
import { Customer } from "../infra/database/entities/Customer";
import { ICreateCustomer } from "../domains/models/ICreateUser";
import { ICustomersRepository } from "../domains/repositories/ICustomersRepositories";
import { inject, injectable } from "tsyringe";

@injectable()
export default class CreateCustomerService {
  constructor(
    @inject('CustomersRepository')
    private readonly customerRepository: ICustomersRepository) {}
  async execute({name, email}: ICreateCustomer):Promise <Customer> {
    const emailExists = await this.customerRepository.findByEmail(email);

    if(emailExists) {
      throw new AppError('Email address alredy used', 409);
    }

    const customer = await this.customerRepository.create({name, email})


    return customer;
  }
}
