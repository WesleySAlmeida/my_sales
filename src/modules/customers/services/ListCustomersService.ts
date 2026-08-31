import { Service, Inject } from "typedi";
import { IPagination } from "@shared/interfaces/pagination.interface";
import { Customer } from "../infra/database/entities/Customer";
import { ICustomersRepository } from "@modules/customers/domains/repositories/ICustomersRepositories";

@Service()
export default class ListCustomersService {
  constructor(
    @Inject("CustomersRepository")
    private readonly customerRepository: ICustomersRepository
  ) {}

  async execute(page: number = 1, limite: number = 10): Promise<IPagination<Customer>> {
    const [data, total] = await this.customerRepository.findAndCount({
      take: limite,
      skip: (page - 1) * limite, // corrigido para usar limite
    });

    const totalPages = Math.ceil(total / limite);

    return {
      data,
      total,
      per_page: limite,
      current_page: page,
      total_pages: totalPages,
      next_page: page < totalPages ? page + 1 : null,
      prev_page: page > 1 ? page - 1 : null,
    } as IPagination<Customer>;
  }
}
