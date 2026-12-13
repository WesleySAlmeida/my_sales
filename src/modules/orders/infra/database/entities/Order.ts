import { Customer } from "@modules/customers/infra/database/entities/Customer";

import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

import { OrdersProducts } from "./OrderProducts";

@Entity("orders")
export class Order {

  @PrimaryGeneratedColumn()
  id: number;

  // Cliente responsável pelo pedido
  @ManyToOne(() => Customer)
  @JoinColumn({ name: "customer_id" })
  customer: Customer;

  // Produtos pertencentes ao pedido
  @OneToMany(
    () => OrdersProducts,
    order_products => order_products.order,
    {
      cascade: true,
    }
  )
  order_products: OrdersProducts[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
