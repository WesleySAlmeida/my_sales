import 'dotenv/config';
import 'reflect-metadata';
import 'express-async-errors';

import express from 'express';
import cors from 'cors';
import { errors } from 'celebrate';

// Container de dependências
import '@shared/container';

// Rotas
import routes from './routes/index';

// Middlewares
import ErrorHandleMiddleware from '../../middlewares/ErrorHandleMiddleware';
import rateLimiter from '@shared/middlewares/rateLimiter';

// Banco de dados
import { AppDataSource } from '../typeorm/data-source';

// Verificação das variáveis de ambiente
console.log('Verificando variáveis de ambiente:');

console.log({
  APP_SECRET: !!process.env.APP_SECRET,
  REDIS_HOST: process.env.REDIS_HOST,
  REDIS_PORT: process.env.REDIS_PORT,
});

// Inicialização da aplicação
AppDataSource.initialize()
  .then(async () => {
    const app = express();

    // Configurações
    app.use(cors());
    app.use(express.json());

    // Rate Limiter
    app.use(rateLimiter);

    // Rotas
    app.use(routes);

    // Tratamento de erros
    app.use(errors());
    app.use(ErrorHandleMiddleware.handleError);

    console.log('Connected to the database!');

    app.listen(3333, () => {
      console.log('Server started on port 3333!');
    });
  })
  .catch((error) => {
    console.error('Failed to connect to the database:', error);
  });
