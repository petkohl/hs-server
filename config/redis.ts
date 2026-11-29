import { RedisStore } from 'connect-redis';
import { createClient } from 'redis';

export const redisClient = createClient();

redisClient.on('error', (err) => {
  console.error('Redis Client Error:', err);
});

redisClient.on('connect', () => {
  console.log('Redis Client Connected');
});

// Connect to Redis
redisClient.connect().catch(console.error);

// Create Redis session store
export const redisStore = new RedisStore({
  client: redisClient,
});

redisStore.on('error', (err) => {
  console.error('Redis Store error:', err);
});

export default redisClient;
