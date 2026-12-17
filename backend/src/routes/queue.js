import { Router } from 'express';
import {
  getQueueTasks,
  getQueueSystemStatus,
  enqueueTask,
  getJobStatus,
  getQueueStats,
  getRecentJobs,
  pauseQueue,
  resumeQueue,
  retryJob,
  deleteJob,
  requeueFailedJobs,
  cleanQueue,
} from '../controllers/queueController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/tasks', authenticateToken, getQueueTasks);
router.get('/system-status', authenticateToken, getQueueSystemStatus);
router.post('/enqueue', authenticateToken, enqueueTask);
router.get('/job/:id', authenticateToken, getJobStatus);
router.post('/job/:id/retry', authenticateToken, retryJob);
router.delete('/job/:id', authenticateToken, deleteJob);
router.get('/stats', authenticateToken, getQueueStats);
router.get('/jobs', authenticateToken, getRecentJobs);
router.post('/jobs/requeue-failed', authenticateToken, requeueFailedJobs);
router.post('/clean', authenticateToken, cleanQueue);
router.post('/pause', authenticateToken, pauseQueue);
router.post('/resume', authenticateToken, resumeQueue);

export default router;
