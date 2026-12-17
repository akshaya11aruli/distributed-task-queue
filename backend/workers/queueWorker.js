import 'dotenv/config';
import { createWorker, checkRedisConnection, getRedisClient } from '../src/config/queue.js';
import { getTaskHandler } from '../src/tasks/index.js';
import config from '../src/config/env.js';

const workerHeartbeatKey = `${config.queue.name}:worker:heartbeat`;
const heartbeatClient = getRedisClient();
let heartbeatTimer;

const worker = createWorker(config.queue.name, async (job) => {
  const handler = getTaskHandler(job.name);

  if (!handler) {
    throw new Error(`No handler found for task: ${job.name}`);
  }

  console.log(`\n▶️  Processing job ${job.id} (${job.name})`);
  console.log(`   Data:`, JSON.stringify(job.data));

  try {
    const result = await handler(job.data, job);
    console.log(`✅ Job ${job.id} completed`);
    return result;
  } catch (error) {
    console.error(`❌ Job ${job.id} failed:`, error.message);
    throw error;
  }
});

// Event listeners
worker.on('completed', (job, result) => {
  console.log(`✨ Job completed: ${job.id} (${job.name})`);
});

worker.on('failed', (job, err) => {
  console.error(`🚨 Job failed: ${job?.id} (${job?.name})`);
  console.error(`   Error: ${err.message}`);
  console.error(`   Attempts: ${job?.attemptsMade}/${job?.opts.attempts}`);
});

worker.on('progress', (job, progress) => {
  console.log(`📊 Progress: ${job.id} - ${progress}%`);
});

worker.on('error', (err) => {
  console.error('🔴 Worker error:', err.message);
});

// Startup
(async () => {
  const isConnected = await checkRedisConnection();
  if (!isConnected) {
    console.error('❌ Cannot connect to Redis. Exiting.');
    process.exit(1);
  }

  console.log(`\n👷 Queue Worker started`);
  console.log(`   Queue: ${config.queue.name}`);
  console.log(`   Concurrency: ${config.queue.maxWorkers}`);
  console.log(`   Max Attempts: ${config.queue.maxAttempts}\n`);

  const sendHeartbeat = async () => {
    try {
      await heartbeatClient.set(
        workerHeartbeatKey,
        JSON.stringify({ pid: process.pid, timestamp: Date.now() }),
        'EX',
        30
      );
    } catch (error) {
      console.error('⚠️ Worker heartbeat failed:', error.message);
    }
  };

  await sendHeartbeat();
  heartbeatTimer = setInterval(sendHeartbeat, 10000);
})();

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down worker...');
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
  }
  heartbeatClient.disconnect();
  await worker.close();
  process.exit(0);
});
