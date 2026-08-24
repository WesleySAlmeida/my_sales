import { ICustomer } from "@modules/customers/domains/models/ICustumer";
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";


@Entity ('customers')
export class Customer implements ICustomer {
  @PrimaryGeneratedColumn()
  id:number;

  @Column()
  name: string;

  @Column()
  email: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
