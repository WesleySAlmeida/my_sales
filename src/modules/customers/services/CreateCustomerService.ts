import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { Customer } from "../infra/database/entities/Customer";
import { ICreateCustomer } from "../domains/models/ICreateCustomer";
import { ICustomersRepository } from "../domains/repositories/ICustomersRepositories";

@Service()
export default class CreateCustomerService {
  constructor(
    @Inject("CustomersRepository")
    private readonly customerRepository: ICustomersRepository
  ) {}

  public async execute({ name, email }: ICreateCustomer): Promise<Customer> {
    const emailExists = await this.customerRepository.findByEmail(email);
    if (emailExists) {
      throw new AppError("Email address already used.", 409);
    }
    return this.customerRepository.create({ name, email });
  }
}
