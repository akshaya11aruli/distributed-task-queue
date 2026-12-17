import { createQueue, checkRedisConnection, getRedisClient } from '../config/queue.js';
import { tasks } from '../tasks/index.js';
import { asyncHandler } from '../middleware/errorHandler.js';

let queue;
const queueName = process.env.QUEUE_NAME || 'shitaks_tasks';
const workerHeartbeatKey = `${queueName}:worker:heartbeat`;
const availableJobStates = [
  'waiting',
  'active',
  'completed',
  'failed',
  'delayed',
  'paused',
  'prioritized',
];
const cleanableStates = ['completed', 'failed', 'delayed', 'wait', 'paused'];

const getQueue = () => {
  if (!queue) {
    queue = createQueue();
  }
  return queue;
};

export const getQueueTasks = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    queue: queueName,
    tasks: Object.keys(tasks),
  });
});

export const getQueueSystemStatus = asyncHandler(async (req, res) => {
  const redisConnected = await checkRedisConnection();
  let workerOnline = false;
  let worker = null;

  if (redisConnected) {
    const client = getRedisClient();
    try {
      const raw = await client.get(workerHeartbeatKey);
      if (raw) {
        workerOnline = true;
        worker = JSON.parse(raw);
      }
    } catch (error) {
      workerOnline = false;
    } finally {
      client.disconnect();
    }
  }

  res.json({
    success: true,
    queue: queueName,
    system: {
      redisConnected,
      workerOnline,
      worker,
      status: redisConnected && workerOnline ? 'ready' : 'degraded',
    },
    guidance:
      redisConnected && workerOnline
        ? 'Queue is operational'
        : 'Start Redis and run `npm run dev:worker` in backend to process jobs',
  });
});

export const enqueueTask = asyncHandler(async (req, res) => {
  const { taskName, data = {}, options = {} } = req.body;

  if (!taskName) {
    return res.status(400).json({ error: 'taskName is required' });
  }

  if (!tasks[taskName]) {
    return res.status(400).json({
      error: `Unknown task: ${taskName}`,
      availableTasks: Object.keys(tasks),
    });
  }

  try {
    const job = await getQueue().add(taskName, data, {
      attempts: Number(process.env.MAX_ATTEMPTS || 3),
      backoff: { type: 'exponential', delay: 2000 },
      removeOnComplete: true,
      removeOnFail: false,
      ...options,
    });

    res.status(202).json({
      success: true,
      message: 'Task enqueued',
      job: {
        id: job.id,
        name: job.name,
        queue: queueName,
      },
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      error: `Queue unavailable: ${error.message}`,
    });
  }
});

export const getJobStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const job = await getQueue().getJob(id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const state = await job.getState();

    res.json({
      success: true,
      job: {
        id: job.id,
        name: job.name,
        state,
        progress: job.progress || 0,
        attemptsMade: job.attemptsMade,
        data: job.data,
        returnvalue: job.returnvalue,
        failedReason: job.failedReason,
      },
    });
  } catch (error) {
    res.status(503).json({ success: false, error: `Queue unavailable: ${error.message}` });
  }
});

export const getQueueStats = asyncHandler(async (req, res) => {
  try {
    const [counts, paused] = await Promise.all([
      getQueue().getJobCounts('waiting', 'active', 'completed', 'failed', 'delayed'),
      getQueue().isPaused(),
    ]);

    res.json({
      success: true,
      queue: queueName,
      paused,
      counts,
    });
  } catch (error) {
    res.status(503).json({ success: false, error: `Queue unavailable: ${error.message}` });
  }
});

export const getRecentJobs = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit || 20), 1), 100);
  const { state } = req.query;

  if (state && !availableJobStates.includes(state)) {
    return res.status(400).json({
      error: `Invalid state: ${state}`,
      availableStates: availableJobStates,
    });
  }

  const states = state ? [state] : ['waiting', 'active', 'completed', 'failed', 'delayed'];

  try {
    const jobs = await getQueue().getJobs(states, 0, limit - 1, true);

    const data = await Promise.all(
      jobs.map(async (job) => {
        const state = await job.getState();
        return {
          id: job.id,
          name: job.name,
          state,
          progress: job.progress || 0,
          attemptsMade: job.attemptsMade,
          delay: job.delay,
          timestamp: job.timestamp,
          finishedOn: job.finishedOn,
          failedReason: job.failedReason,
        };
      })
    );

    res.json({ success: true, count: data.length, jobs: data });
  } catch (error) {
    res.status(503).json({ success: false, error: `Queue unavailable: ${error.message}` });
  }
});

export const pauseQueue = asyncHandler(async (req, res) => {
  try {
    await getQueue().pause();
    res.json({ success: true, message: 'Queue paused' });
  } catch (error) {
    res.status(503).json({ success: false, error: `Queue unavailable: ${error.message}` });
  }
});

export const resumeQueue = asyncHandler(async (req, res) => {
  try {
    await getQueue().resume();
    res.json({ success: true, message: 'Queue resumed' });
  } catch (error) {
    res.status(503).json({ success: false, error: `Queue unavailable: ${error.message}` });
  }
});

export const retryJob = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const job = await getQueue().getJob(id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    await job.retry();

    res.json({ success: true, message: 'Retry requested', jobId: id });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

export const deleteJob = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const job = await getQueue().getJob(id);

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    await job.remove();

    res.json({ success: true, message: 'Job removed', jobId: id });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

export const requeueFailedJobs = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(Number(req.body.limit || 50), 1), 200);

  try {
    const failedJobs = await getQueue().getJobs(['failed'], 0, limit - 1, true);
    let retried = 0;
    const errors = [];

    for (const job of failedJobs) {
      try {
        await job.retry();
        retried += 1;
      } catch (error) {
        errors.push({ id: job.id, error: error.message });
      }
    }

    res.json({
      success: true,
      message: 'Failed job requeue operation completed',
      totalFailedChecked: failedJobs.length,
      retried,
      errors,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

export const cleanQueue = asyncHandler(async (req, res) => {
  const statuses = Array.isArray(req.body.statuses) && req.body.statuses.length > 0
    ? req.body.statuses
    : ['completed', 'failed'];
  const grace = Number(req.body.grace || 0);
  const limit = Math.min(Math.max(Number(req.body.limit || 500), 1), 5000);

  const invalid = statuses.filter((status) => !cleanableStates.includes(status));
  if (invalid.length > 0) {
    return res.status(400).json({
      error: `Invalid clean statuses: ${invalid.join(', ')}`,
      cleanableStates,
    });
  }

  try {
    const result = {};

    for (const status of statuses) {
      const removed = await getQueue().clean(grace, limit, status);
      result[status] = removed.length;
    }

    res.json({
      success: true,
      message: 'Queue cleanup complete',
      cleaned: result,
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});
