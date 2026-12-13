import { Customer } from "@modules/customers/infra/database/entities/Customer";

// Produto pertencente a um pedido
export interface ICreateOrderProducts {
  product_id: number;
  quantity: number;
  price: number;
}

// Pedido com múltiplos produtos
export interface ICreateOrder {
  customer: Customer;
  products: ICreateOrderProducts[];
}

// Pedido com apenas um produto
export interface ICreateSingleOrder {
  customer_id: number;
  product_id: number;
  quantity: number;
}
