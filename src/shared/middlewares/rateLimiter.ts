import AppError from '@shared/errors/AppError';
import { Request, Response, NextFunction } from 'express';
import { RateLimiterRedis } from 'rate-limiter-flexible';
import { createClient } from 'redis';

const redisClient = createClient({
  url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`,
  password: process.env.REDIS_PASS || undefined,
});

redisClient.on('error', (error) => {
  console.error('Erro no Redis:', error);
});

redisClient.on('connect', () => {
  console.log('Redis: conexão estabelecida');
});

redisClient.on('ready', () => {
  console.log('Redis: pronto para receber comandos');
});

redisClient.on('end', () => {
  console.log('Redis: conexão encerrada');
});

redisClient.connect()
  .then(() => {
    console.log('Redis conectado com sucesso!');
  })
  .catch((error) => {
    console.error('Falha ao conectar Redis:', error);
  });

const limiter = new RateLimiterRedis({
  storeClient: redisClient,
  useRedisPackage: true,
  keyPrefix: 'ratelimit',
  points: 5,
  duration: 5,
});

export default async function rateLimiter(
  request: Request,
  response: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const ip = request.ip || 'unknown';

    console.log('========== RATE LIMITER ==========');

    console.log('IP:', ip);

    console.log('Redis isOpen:', redisClient.isOpen);

    console.log('Redis isReady:', redisClient.isReady);

    const result = await limiter.consume(ip);

    console.log('Pontos restantes:', result.remainingPoints);

    console.log('RateLimiter executado com sucesso!');

    console.log('==================================');

    next();

  } catch (error: unknown) {
    console.error('ERRO NO RATE LIMITER:', error);

    if (
      typeof error === 'object' &&
      error !== null &&
      'remainingPoints' in error &&
      'msBeforeNext' in error
    ) {
      next(new AppError('Too many requests', 429));
      return;
    }

    next(error);
  }
}
