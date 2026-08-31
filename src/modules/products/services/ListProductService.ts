import { Service, Inject } from "typedi";
import RedisCache from "@shared/cache/RedisCache";
import { Product } from "../infra/database/entities/Product";
import { IProductsRepository } from "../domains/repositories/IProductsRepository";

@Service()
export default class ListProductService {
  constructor(
    @Inject("ProductsRepository")
    private readonly productsRepository: IProductsRepository
  ) {}

  async execute(): Promise<Product[]> {
    const redisCache = new RedisCache();

    let products = await redisCache.recover<Product[]>(
      "api-mysales-PRODUCT-LIST"
    );

    if (!products) {
      products = await this.productsRepository.find();

      await redisCache.save("api-mysales-PRODUCT-LIST", JSON.stringify(products));
    }

    return products;
  }
}
