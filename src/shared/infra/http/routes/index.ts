import productsRouter from '@modules/products/infra/routes/ProductRoutes';
import avatarRouter from '@modules/users/infra/routes/AvatarRoutes';
import sessionsRouter from '@modules/users/infra/routes/SessionRoutes';
import usersRouter from '@modules/users/infra/routes/UserRoutes';
import express, {Router} from 'express';
import uploadConfig from '@config/upload';
import passwordRouter from '@modules/users/infra/routes/PasswordRoutes';
import profileRouter from '@modules/users/infra/routes/ProfileRoutes';
import customerRouter from '@modules/customers/infra/http/routes/CustomerRoutes';
import ordersRouter from '@modules/orders/infra/routes/OrdersRoutes';

const routes = Router();

routes.get('/health', (request, response) => {
  return response.json( { message: 'Hello Dev! I am Live!'})
})

routes.use('/products', productsRouter);
routes.use('/users', usersRouter);
routes.use('/sessions', sessionsRouter);
routes.use('/avatar', avatarRouter);
routes.use('/files', express.static(uploadConfig.directory));
routes.use('/passwords', passwordRouter);
routes.use('/profiles', profileRouter);
routes.use('/customers', customerRouter);
routes.use('/orders', ordersRouter);

export default routes;
