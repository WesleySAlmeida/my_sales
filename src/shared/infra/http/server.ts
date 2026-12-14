import 'dotenv/config';
import 'reflect-metadata';
import 'express-async-errors';

import express from 'express';
import cors from 'cors';
import { errors } from 'celebrate';


import '@shared/container';


import routes from './routes/index';


import ErrorHandleMiddleware from '../../middlewares/ErrorHandleMiddleware';
import rateLimiter from '@shared/middlewares/rateLimiter';


import { AppDataSource } from '../typeorm/data-source';



AppDataSource.initialize()
  .then(async () => {
    const app = express();


    app.use(cors());
    app.use(express.json());


    app.use(rateLimiter);


    app.use(routes);


    app.use(errors());
    app.use(ErrorHandleMiddleware.handleError);


    app.listen(3333, () => {
      console.log('Server started on port 3333!');
    });
  })
  .catch((error) => {
    console.error('Failed to connect to the database:', error);
  });
