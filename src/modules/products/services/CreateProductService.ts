import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { Product } from "../infra/database/entities/Product";
import { ICreateProduct } from "../domains/models/ICreateProduct";
import { IProductsRepository } from "../domains/repositories/IProductsRepository";
import RedisCache from "@shared/cache/RedisCache";

@Service()
export default class CreateProductService {
  constructor(
    @Inject("ProductsRepository")
    private readonly productsRepository: IProductsRepository
  ) {}

  async execute({ name, price, quantity }: ICreateProduct): Promise<Product> {
    const redisCache = new RedisCache();

    const productExists = await this.productsRepository.findByName(name);

    if (productExists) {
      throw new AppError("There is already one product with this name", 409);
    }

    const product = this.productsRepository.create({
      name,
      price,
      quantity,
    });

    await this.productsRepository.save(product);

    await redisCache.invalidate("api-mysales-PRODUCT-LIST");

    return product;
  }
}
