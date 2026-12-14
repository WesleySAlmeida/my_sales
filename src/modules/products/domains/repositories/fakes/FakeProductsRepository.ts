import { Product } from "../../../infra/database/entities/Product";

import { IProductsRepository } from "../IProductsRepository";

interface IFindProducts {
  id: string;
}

export default class FakeProductsRepository
  implements IProductsRepository {

  private products: Product[] = [];

  private nextId = 1;

  // Buscar produto pelo nome
  public async findByName(
    name: string
  ): Promise<Product | null> {

    const product = this.products.find(
      product => product.name === name
    );

    return product || null;
  }

  // Buscar produto pelo ID
  public async findById(
    id: string
  ): Promise<Product | null> {

    const product = this.products.find(
      product => String(product.id) === String(id)
    );

    return product || null;
  }

  // Buscar vários produtos pelos IDs
  public async findAllByIds(
    products: IFindProducts[]
  ): Promise<Product[]> {

    const productIds = products.map(
      product => String(product.id)
    );

    return this.products.filter(
      product => productIds.includes(String(product.id))
    );
  }

  // Listar todos os produtos
  public async find(): Promise<Product[]> {
    return this.products;
  }

  // Criar produto
  public create(data: Partial<Product>): Product {

    const product = new Product();

    Object.assign(product, data);

    product.id = String(this.nextId++);

    product.created_at = new Date();
    product.updated_at = new Date();

    return product;
  }

  // Salvar produto
  public async save(product: Product): Promise<Product> {

    const index = this.products.findIndex(
      item => item.id === product.id
    );

    if (index !== -1) {
      this.products[index] = product;
    } else {
      this.products.push(product);
    }

    return product;
  }

  // Remover produto
  public async remove(product: Product): Promise<void> {

    this.products = this.products.filter(
      item => item.id !== product.id
    );
  }
}
