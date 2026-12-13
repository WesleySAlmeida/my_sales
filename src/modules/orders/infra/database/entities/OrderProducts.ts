import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from "typeorm";

import { Order } from "./Order";

import { Product } from "@modules/products/infra/database/entities/Product";

@Entity("orders_products")
export class OrdersProducts {

  @PrimaryGeneratedColumn()
  id: number;

  // Relacionamento com pedido
  @ManyToOne(() => Order, order => order.order_products)
  @JoinColumn({ name: "order_id" })
  order: Order;

  @RelationId((item: OrdersProducts) => item.order)
  order_id: number;

  // Relacionamento com produto
  @ManyToOne(() => Product, product => product.order_products)
  @JoinColumn({ name: "product_id" })
  product: Product;

  @RelationId((item: OrdersProducts) => item.product)
  product_id: number;

  // Preço do produto no momento da compra
  @Column("decimal")
  price: number;

  // Quantidade comprada
  @Column("int")
  quantity: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
