import { Product } from "../../infra/database/entities/Product";

interface IFindProducts {
  id: string;
}

export interface IProductsRepository {
  findByName(name: string): Promise<Product | null>;
  findById(id: string): Promise<Product | null>;
  findAllByIds(products: IFindProducts[]): Promise<Product[]>;
  find(): Promise<Product[]>; 
  create(data: Partial<Product>): Product;
  save(product: Product): Promise<Product>;
  remove(product: Product): Promise<void>;
}
