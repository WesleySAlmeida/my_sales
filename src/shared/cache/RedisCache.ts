import Redis, { Redis as RedisClient } from 'ioredis';
import cacheConfig from '@config/cache';

export default class RedisCache {
  private client: RedisClient;

  constructor() {
    console.log('========== REDIS CACHE ==========');

    console.log('Configuração Redis:', {
      host: cacheConfig.config.redis.host,
      port: cacheConfig.config.redis.port,
    });

    this.client = new Redis(cacheConfig.config.redis);

    this.client.on('error', (error) => {
      console.error('Erro na conexão do RedisCache:', error);
    });

    this.client.on('ready', () => {
      console.log('RedisCache conectado com sucesso!');
    });
  }

  async save(key: string, value: string): Promise<void> {
    await this.client.set(key, value);
  }

  async recover<T>(key: string): Promise<T | null> {
    const data = await this.client.get(key);

    if (!data) {
      return null;
    }

    return JSON.parse(data) as T;
  }

  async invalidate(key: string): Promise<void> {
    console.log('Invalidando cache:', key);

    await this.client.del(key);

    console.log('Cache invalidado com sucesso!');
  }


}
