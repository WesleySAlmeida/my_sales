import "reflect-metadata";
import { Container } from "typedi";

// Customers
import CustomersRepository from "@modules/customers/infra/database/repositories/CustomersRepository";
import { ICustomersRepository } from "@modules/customers/domains/repositories/ICustomersRepositories";

// Orders
import OrdersRepository from "@modules/orders/infra/database/repositories/OrderRepositories";
import { IOrdersRepository } from "@modules/orders/domains/repositories/IOrdersRepository";

// Products
import ProductsRepository from "@modules/products/infra/database/repositories/ProductsRepositories";
import { IProductsRepository  } from "@modules/products/domains/repositories/IProductsRepository";

//Users
import UsersRepository from "@modules/users/infra/database/repositories/UsersRepository";
import { IUsersRepository } from "@modules/users/domains/repositories/IUsersRepository";

import UserTokensRepository from "@modules/users/infra/database/repositories/UserTokensRepository";
import { IUserTokensRepository } from "@modules/users/domains/repositories/IUserTokensRepository";

// Registro dos repositórios
Container.set<ICustomersRepository>("CustomersRepository", new CustomersRepository());
Container.set<IOrdersRepository>("OrdersRepository", new OrdersRepository());
Container.set<IProductsRepository>("ProductsRepository", new ProductsRepository());
Container.set<IUsersRepository>("UsersRepository", new UsersRepository());
Container.set<IUserTokensRepository>("UserTokensRepository", new UserTokensRepository());

