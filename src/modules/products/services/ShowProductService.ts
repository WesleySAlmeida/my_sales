import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { Product } from "../infra/database/entities/Product";
import { IProductsRepository } from "../domains/repositories/IProductsRepository";

interface IShowProduct {
  id: string;
}

@Service()
export default class ShowProductService {
  constructor(
    @Inject("ProductsRepository")
    private readonly productsRepository: IProductsRepository
  ) {}

  async execute({ id }: IShowProduct): Promise<Product> {
    const product = await this.productsRepository.findById(id);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    return product;
  }
}
