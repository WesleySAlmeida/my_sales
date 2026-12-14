import { Service, Inject } from "typedi";
import AppError from "@shared/errors/AppError";
import { Product } from "../infra/database/entities/Product";
import { IProductsRepository } from "../domains/repositories/IProductsRepository";
import RedisCache from "@shared/cache/RedisCache";
import { IUpdateProduct } from "../domains/models/IUpdateProduct";

@Service()
export default class UpdatedProductService {
  constructor(
    @Inject("ProductsRepository")
    private readonly productsRepository: IProductsRepository
  ) {}

  async execute({ name, id, quantity, price }: IUpdateProduct): Promise<Product> {
    const redisCache = new RedisCache();

    const product = await this.productsRepository.findById(id);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    const productExists = await this.productsRepository.findByName(name);

    if (productExists && String(productExists.id) !== String(id)) {
      throw new AppError("There is already one product with this name", 409);
    }

    product.name = name;
    product.price = price;
    product.quantity = quantity;

    await this.productsRepository.save(product);

    await redisCache.invalidate("api-mysales-PRODUCT-LIST");

    return product;
  }
}
