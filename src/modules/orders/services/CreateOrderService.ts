import { Product } from "@modules/products/infra/database/entities/Product";
import { Order } from "../infra/database/entities/Order";
import CustomersRepository from "@modules/customers/infra/database/repositories/CustomerRepositories";
import AppError from "@shared/errors/AppError";
import { productsRepositories } from "@modules/products/infra/database/repositories/ProductsRepositories";
import { orderRepositories } from "../infra/database/repositories/OrderRepositories";

interface ICreateOrder{
  customer_id: string;
  products: Product[];
}

interface ICreateOrderProducts {
  productId: string;
  quantity: number;
  price: number;
}

export class CreateOrderService {
  async execute({ customer_id, products }: ICreateOrder): Promise<Order> {
    const customerRepository = new CustomersRepository();
    const customerExists = await customerRepository.findById(Number(customer_id));

    if(!customerExists) {
    throw new AppError('Could not find any customer with the given id.')
    }

    const existsProducts = await productsRepositories.findAllByIds(products);

    if(!existsProducts.length) {
      throw new AppError('Could not find any products with the given id.')
    }

    const existsProductsIds = products.map(product => product.id);

    const checkInexistentProducts = products.filter(product => !existsProductsIds.includes(product.id))

    if(checkInexistentProducts.length) {
      throw new AppError(`Could not find products ${checkInexistentProducts[0].id}.`, 404)
    }

    const quantityAvailable = products.filter(product => {
      existsProducts.filter(productExisten => productExisten.id === product.id)[0].quantity < product.quantity;
    })

    if(quantityAvailable.length) {
      throw new AppError('The quantity is not available for' , 409)
    }

    const serializedProducts = products.map(product => ({
      product_id: product.id,
      quantity: product.quantity,
      price: existsProducts.filter(p => p.id === product.id)[0].price
    }))

    const order = await orderRepositories.createOrder({
      customer: customerExists,
      products: serializedProducts,
    })

    const {order_products} = order

    const updateProductQuantity =  order_products.map(product => ({
      id: product.product_id,
      quantity: existsProducts.filter(p => p.id === product.product_id)[0].quantity - product.quantity,
    }));

    await productsRepositories.save(updateProductQuantity);

    return order;
  }
}
