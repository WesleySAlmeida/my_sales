import { Customer } from "@modules/customers/infra/database/entities/Customer";

// Pedido com múltiplos produtos
export interface ICreateOrderProducts {
  product_id: string;
  quantity: number;
  price: number;
}

export interface ICreateOrder {
  customer: Customer;
  products: ICreateOrderProducts[];
}

// Pedido com apenas um produto
export interface ICreateSingleOrder {
  customer_id: string;
  product_id: string;
  quantity: number;
}
