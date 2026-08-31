import { AppDataSource } from "@shared/infra/typeorm/data-source";
import { Product } from "../entities/Product";
import { In, Repository } from "typeorm";
import { IProductsRepository } from "@modules/products/domains/repositories/IProductsRepository";

interface IFindProducts {
  id: string;
}

export default class ProductsRepository implements IProductsRepository {
  private ormRepository: Repository<Product>;

  constructor() {
    this.ormRepository = AppDataSource.getRepository(Product);
  }

  async findByName(name: string): Promise<Product | null> {
    return this.ormRepository.findOneBy({ name });
  }

  async findById(id: string): Promise<Product | null> {
    return this.ormRepository.findOneBy({ id });
  }

  async findAllByIds(products: IFindProducts[]): Promise<Product[]> {
    const productsIds = products.map(product => product.id);

    return this.ormRepository.find({
      where: { id: In(productsIds) },
    });
  }

  async find(): Promise<Product[]> {
    return this.ormRepository.find();
  }

  create(data: Partial<Product>): Product {
    return this.ormRepository.create(data);
  }

  async save(product: Product): Promise<Product> {
    return this.ormRepository.save(product);
  }

  async remove(product: Product): Promise<void> {
    await this.ormRepository.remove(product);
  }
}
