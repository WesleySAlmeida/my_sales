import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { IProductsRepository } from "../domains/repositories/IProductsRepository";
import RedisCache from "@shared/cache/RedisCache";

interface IDeleteProduct {
  id: string;
}

@Service()
export default class DeleteProductService {
  constructor(
    @Inject("ProductsRepository")
    private readonly productsRepository: IProductsRepository
  ) {}

  async execute({ id }: IDeleteProduct): Promise<void> {
    const product = await this.productsRepository.findById(id);
    const redisCache = new RedisCache();

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    await redisCache.invalidate("api-mysales-PRODUCT-LIST");
    await this.productsRepository.remove(product);
  }
}
