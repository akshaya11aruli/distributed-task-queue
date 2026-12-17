import { useEffect, useState } from 'react';
import { authHeaders, requestJson } from '../api/client';
import { useAuth } from '../context/useAuth';

const jobStateOptions = ['all', 'waiting', 'active', 'completed', 'failed', 'delayed'];

function QueuePage() {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [selectedTask, setSelectedTask] = useState('generateInventoryReport');
  const [jobState, setJobState] = useState('all');
  const [jobLimit, setJobLimit] = useState(20);
  const [jobId, setJobId] = useState('');
  const [jobStatus, setJobStatus] = useState(null);
  const [systemStatus, setSystemStatus] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [payloadText, setPayloadText] = useState('{"triggeredBy":"dashboard"}');
  const [delayMs, setDelayMs] = useState(0);
  const [priority, setPriority] = useState(1);
  const [attempts, setAttempts] = useState(3);
  const [cleanStatuses, setCleanStatuses] = useState('completed,failed');
  const [message, setMessage] = useState('');

  const headers = { ...authHeaders(token) };

  async function loadTasks() {
    try {
      const data = await requestJson('/api/queue/tasks', { headers });
      setTasks(data.tasks || []);
      if ((data.tasks || []).length > 0 && !data.tasks.includes(selectedTask)) {
        setSelectedTask(data.tasks[0]);
      }
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function loadSystemStatus() {
    try {
      const data = await requestJson('/api/queue/system-status', { headers });
      setSystemStatus(data);
      if (data.system.status !== 'ready') {
        setMessage(data.guidance);
      }
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function loadStats() {
    try {
      const data = await requestJson('/api/queue/stats', { headers });
      setStats(data);
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function loadJobs() {
    try {
      const query = new URLSearchParams({ limit: String(jobLimit) });
      if (jobState !== 'all') {
        query.set('state', jobState);
      }
      const data = await requestJson(`/api/queue/jobs?${query.toString()}`, { headers });
      setJobs(data.jobs || []);
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function refreshDashboard() {
    await Promise.all([loadSystemStatus(), loadStats(), loadJobs()]);
  }

  async function enqueueTask() {
    setMessage('');
    try {
      let payload = {};
      if (payloadText.trim()) {
        payload = JSON.parse(payloadText);
      }

      const body = {
        taskName: selectedTask,
        data: payload,
        options: {
          attempts,
          priority,
          delay: delayMs,
        },
      };

      const data = await requestJson('/api/queue/enqueue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(body),
      });

      setJobId(String(data.job?.id || ''));
      setMessage(`Enqueued job ${data.job?.id}`);
      await loadJobs();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function checkJobStatus() {
    if (!jobId) return;
    setMessage('');
    try {
      const data = await requestJson(`/api/queue/job/${jobId}`, { headers });
      setJobStatus(data.job || null);
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function retryCurrentJob() {
    if (!jobId) return;
    setMessage('');
    try {
      await requestJson(`/api/queue/job/${jobId}/retry`, { method: 'POST', headers });
      setMessage(`Retry requested for ${jobId}`);
      await refreshDashboard();
      await checkJobStatus();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function removeCurrentJob() {
    if (!jobId) return;
    setMessage('');
    try {
      await requestJson(`/api/queue/job/${jobId}`, { method: 'DELETE', headers });
      setMessage(`Removed ${jobId}`);
      setJobStatus(null);
      await loadJobs();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function pauseQueue() {
    setMessage('');
    try {
      await requestJson('/api/queue/pause', { method: 'POST', headers });
      setMessage('Queue paused');
      await refreshDashboard();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function resumeQueue() {
    setMessage('');
    try {
      await requestJson('/api/queue/resume', { method: 'POST', headers });
      setMessage('Queue resumed');
      await refreshDashboard();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function requeueFailedJobs() {
    setMessage('');
    try {
      const data = await requestJson('/api/queue/jobs/requeue-failed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ limit: 100 }),
      });
      setMessage(`Requeued ${data.retried}/${data.totalFailedChecked} failed jobs`);
      await refreshDashboard();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function cleanQueue() {
    setMessage('');
    try {
      const statuses = cleanStatuses
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const data = await requestJson('/api/queue/clean', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({ statuses, grace: 0, limit: 1000 }),
      });
      setMessage(`Queue cleaned: ${JSON.stringify(data.cleaned)}`);
      await refreshDashboard();
    } catch (err) {
      setMessage(err.message);
    }
  }

  useEffect(() => {
    void (async () => {
      await loadTasks();
      await refreshDashboard();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timerId = setInterval(() => {
      void refreshDashboard();
    }, 8000);
    return () => clearInterval(timerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh, jobState, jobLimit]);

  const isReady = systemStatus?.system?.status === 'ready';
  const counts = stats?.counts || {};

  return (
    <div className="space-y-4">
      <article className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-ink">Queue Console</h2>
          <div className="flex items-center gap-2">
            <button className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold" onClick={refreshDashboard} type="button">Refresh</button>
            <button className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold" onClick={() => setAutoRefresh((v) => !v)} type="button">
              Auto Refresh: {autoRefresh ? 'On' : 'Off'}
            </button>
          </div>
        </div>
        {systemStatus ? (
          <p className={`mt-2 rounded-lg p-2 text-xs ${isReady ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
            Queue: {systemStatus.queue} | Broker: {systemStatus.system.redisConnected ? 'up' : 'down'} | Worker: {systemStatus.system.workerOnline ? 'online' : 'offline'} | Mode: {systemStatus.system.status}
          </p>
        ) : null}
        {message ? <p className="mt-2 rounded-lg bg-slate-100 p-2 text-sm text-slate-700">{message}</p> : null}
      </article>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-lg font-semibold text-ink">Producer</h3>
          <div className="mt-3 grid gap-2">
            <select className="rounded-lg border border-slate-300 px-3 py-2" value={selectedTask} onChange={(e) => setSelectedTask(e.target.value)}>
              {tasks.map((task) => <option key={task} value={task}>{task}</option>)}
            </select>
            <textarea className="min-h-24 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs" value={payloadText} onChange={(e) => setPayloadText(e.target.value)} placeholder='{"key":"value"}' />
            <div className="grid grid-cols-3 gap-2">
              <input className="rounded-lg border border-slate-300 px-3 py-2" type="number" min={0} value={delayMs} onChange={(e) => setDelayMs(Number(e.target.value))} placeholder="Delay ms" />
              <input className="rounded-lg border border-slate-300 px-3 py-2" type="number" min={1} max={10} value={priority} onChange={(e) => setPriority(Number(e.target.value))} placeholder="Priority" />
              <input className="rounded-lg border border-slate-300 px-3 py-2" type="number" min={1} max={10} value={attempts} onChange={(e) => setAttempts(Number(e.target.value))} placeholder="Attempts" />
            </div>
            <button className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={!isReady} onClick={enqueueTask} type="button">Publish Task</button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded border border-slate-200 p-2">waiting: {counts.waiting || 0}</div>
            <div className="rounded border border-slate-200 p-2">active: {counts.active || 0}</div>
            <div className="rounded border border-slate-200 p-2">completed: {counts.completed || 0}</div>
            <div className="rounded border border-slate-200 p-2">failed: {counts.failed || 0}</div>
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-lg font-semibold text-ink">Broker Controls</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={pauseQueue} type="button">Pause</button>
            <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={resumeQueue} type="button">Resume</button>
            <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={requeueFailedJobs} type="button">Requeue Failed</button>
          </div>
          <div className="mt-3 flex gap-2">
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2" value={cleanStatuses} onChange={(e) => setCleanStatuses(e.target.value)} placeholder="completed,failed" />
            <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={cleanQueue} type="button">Clean</button>
          </div>
          <p className="mt-2 text-xs text-slate-500">Valid cleanup states: completed, failed, delayed, wait, paused</p>
        </article>
      </div>

      <article className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="mr-auto text-lg font-semibold text-ink">Job Explorer</h3>
          <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" value={jobState} onChange={(e) => setJobState(e.target.value)}>
            {jobStateOptions.map((state) => <option key={state} value={state}>{state}</option>)}
          </select>
          <input className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm" type="number" min={1} max={100} value={jobLimit} onChange={(e) => setJobLimit(Number(e.target.value) || 20)} />
          <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={loadJobs} type="button">Load</button>
        </div>
        <div className="mt-3 grid gap-2 lg:grid-cols-[1fr_auto]">
          <input className="rounded-lg border border-slate-300 px-3 py-2" placeholder="JOB_ID" value={jobId} onChange={(e) => setJobId(e.target.value)} />
          <div className="flex gap-2">
            <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={checkJobStatus} type="button">Inspect</button>
            <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={retryCurrentJob} type="button">Retry</button>
            <button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={removeCurrentJob} type="button">Remove</button>
          </div>
        </div>

        {jobStatus ? (
          <pre className="mt-3 overflow-auto rounded-lg bg-slate-100 p-3 text-xs text-slate-700">{JSON.stringify(jobStatus, null, 2)}</pre>
        ) : null}

        <ul className="mt-3 space-y-2 text-xs text-slate-700">
          {jobs.length === 0
            ? <li>No jobs loaded</li>
            : jobs.map((job) => (
              <li className="cursor-pointer rounded border border-slate-200 p-2" key={job.id} onClick={() => setJobId(String(job.id))}>
                {job.id} | {job.name} | {job.state} | attempts={job.attemptsMade} | progress={job.progress || 0}
              </li>
            ))}
        </ul>
      </article>
    </div>
  );
}

export default QueuePage;
