import { env } from '@/config/env';
import { Redis } from 'ioredis';

const redisUri = env.REDIS_URI || 'redis://localhost:6379';

if (!redisUri) throw new Error('REDIS_URI is undefined');

export default new Redis(redisUri);
