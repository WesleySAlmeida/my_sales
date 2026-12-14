import { Customer } from "@modules/customers/infra/database/entities/Customer";


export interface ICreateOrderProducts {
  product_id: number;
  quantity: number;
  price: number;
}


export interface ICreateOrder {
  customer: Customer;
  products: ICreateOrderProducts[];
}

export interface ICreateSingleOrder {
  customer_id: number;
  product_id: number;
  quantity: number;
}
