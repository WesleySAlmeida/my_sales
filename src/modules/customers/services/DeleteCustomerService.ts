import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { ICustomersRepository } from "../domains/repositories/ICustomersRepositories";

interface IDeleteCustomer {
  id: number;
}

@Service()
export default class DeleteCustomerService {
  constructor(
    @Inject("CustomersRepository")
    private readonly customerRepository: ICustomersRepository
  ) {}

  async execute({ id }: IDeleteCustomer): Promise<void> {
    const customer = await this.customerRepository.findById(id);

    if (!customer) {
      throw new AppError("Customer not found", 404);
    }

    await this.customerRepository.remove(customer);
  }
}
