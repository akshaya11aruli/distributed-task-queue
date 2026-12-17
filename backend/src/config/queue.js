import bullmq from 'bullmq';
import Redis from 'ioredis';

const { Queue, Worker, QueueScheduler } = bullmq;

const normalizeLocalhost = (value) => {
  if (!value) return null;

  try {
    const parsed = new URL(value);
    if (parsed.hostname === 'localhost' || parsed.hostname === '::1') {
      parsed.hostname = '127.0.0.1';
    }
    return parsed.toString();
  } catch {
    return value.includes('localhost') ? value.replace('localhost', '127.0.0.1') : value;
  }
};

const redisConnection = process.env.REDIS_URL
  ? {
      url: normalizeLocalhost(process.env.REDIS_URL),
      maxRetriesPerRequest: null,
      connectTimeout: 2000,
      enableOfflineQueue: false,
      retryStrategy: () => null,
    }
  : {
      host: normalizeLocalhost(process.env.REDIS_HOST || '127.0.0.1'),
      port: Number(process.env.REDIS_PORT || 6379),
      maxRetriesPerRequest: null,
      connectTimeout: 2000,
      enableOfflineQueue: false,
      retryStrategy: () => null,
    };

export const createQueue = (queueName = process.env.QUEUE_NAME || 'shitaks_tasks') => {
  return new Queue(queueName, { connection: redisConnection });
};

export const createWorker = (queueName = process.env.QUEUE_NAME || 'shitaks_tasks', processor) => {
  new QueueScheduler(queueName, { connection: redisConnection });
  return new Worker(queueName, processor, {
    connection: redisConnection,
    concurrency: Number(process.env.MAX_WORKERS || 5),
  });
};

export const getRedisClient = () => {
  return new Redis(redisConnection);
};

export const checkRedisConnection = async () => {
  const client = getRedisClient();

  try {
    await client.ping();
    console.log('✓ Redis connected');
    return true;
  } catch (err) {
    console.error('✗ Redis connection failed:', err.message);
    return false;
  } finally {
    client.disconnect();
  }
};
