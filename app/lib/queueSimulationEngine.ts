export const TICK_MS = 500

export type ProcessingMode = 'sync' | 'async'
export type WorkerStatus = 'idle' | 'busy' | 'failed'

export interface QueueConfig {
  mode: ProcessingMode
  trafficRate: number        // requests per second
  workerCount: number        // 1–8
  workerSpeed: number        // jobs per second per worker (1–5)
  maxQueueSize: number       // max async queue capacity (10–200)
  failureProbability: number // 0–50 (%)
  retryEnabled: boolean
}

export interface WorkerState {
  id: number
  status: WorkerStatus
  progress: number           // 0–100
  jobsCompleted: number
  failCount: number
}

export interface QueueMetricsPoint {
  tick: number
  queueLength: number
  syncLatency: number   // ms — what sync mode latency would be
  asyncLatency: number  // ms — what async mode latency would be (always low)
  latency: number       // actual latency for current mode
  throughput: number    // jobs/s processed
  droppedRequests: number
  workerUtilization: number  // 0–100%
  failedJobs: number
  totalProcessed: number
  totalDropped: number
}

export interface QueueTickResult {
  workers: WorkerState[]
  queueLength: number
  droppedThisTick: number
  processedThisTick: number
  failedThisTick: number
  metrics: QueueMetricsPoint
}

const BASE_SYNC_LATENCY_MS = 120
const BASE_ASYNC_LATENCY_MS = 8
const LATENCY_PER_QUEUED_MS = 18

export function simulateQueueTick(
  config: QueueConfig,
  prevWorkers: WorkerState[],
  prevQueueLength: number,
  tick: number,
  totalProcessed: number,
  totalDropped: number,
): QueueTickResult {
  const { mode, trafficRate, workerCount, workerSpeed, maxQueueSize, failureProbability, retryEnabled } = config

  // Generate new requests this tick with slight randomness for realism
  const noise = 1 + (Math.random() - 0.5) * 0.3
  const newRequests = Math.max(0, Math.round(trafficRate * (TICK_MS / 1000) * noise))

  // Initialize workers — carry forward previous state, extend/trim to workerCount
  const workers: WorkerState[] = Array.from({ length: workerCount }, (_, i) => {
    const prev = prevWorkers[i]
    if (prev) return { ...prev, id: i }
    return { id: i, status: 'idle', progress: 0, jobsCompleted: 0, failCount: 0 }
  })

  let queueLength = prevQueueLength
  let droppedThisTick = 0
  let processedThisTick = 0
  let failedThisTick = 0

  // Route incoming requests based on mode
  if (mode === 'async') {
    // API instantly enqueues; drop if queue is full
    const canEnqueue = Math.max(0, maxQueueSize - queueLength)
    const enqueued = Math.min(newRequests, canEnqueue)
    droppedThisTick += newRequests - enqueued
    queueLength += enqueued
  } else {
    // Sync: small internal buffer (workers * 4). Overflow = timeout/drop.
    const syncBuffer = workerCount * 4
    const canBuffer = Math.max(0, syncBuffer - queueLength)
    const buffered = Math.min(newRequests, canBuffer)
    droppedThisTick += newRequests - buffered
    queueLength += buffered
  }

  // Advance worker progress
  const progressPerTick = workerSpeed * 50 // % progress added per 500ms tick

  for (let i = 0; i < workers.length; i++) {
    const w = { ...workers[i] }

    if (w.status === 'failed') {
      // Show failure state for one tick, then become idle
      w.status = 'idle'
      w.progress = 0
      workers[i] = w
      continue
    }

    if (w.status !== 'busy') continue

    w.progress += progressPerTick

    // Handle one or more job completions in a single tick (high worker speed)
    while (w.progress >= 100 && w.status === 'busy') {
      w.progress -= 100

      const failed = Math.random() * 100 < failureProbability
      if (failed) {
        failedThisTick++
        w.failCount++
        w.status = 'failed'
        w.progress = 100

        // Retry: put back in queue (async mode only, if space available)
        if (retryEnabled && mode === 'async' && queueLength < maxQueueSize) {
          queueLength++
        }
        break
      } else {
        processedThisTick++
        w.jobsCompleted++

        // Immediately pick up next job if queue has more
        if (queueLength > 0) {
          queueLength--
          // Keep some residual progress to show continuity
          w.progress = Math.min(w.progress, 30)
        } else {
          w.status = 'idle'
          w.progress = 0
          break
        }
      }
    }

    workers[i] = w
  }

  // Assign queued jobs to idle workers
  for (let i = 0; i < workers.length; i++) {
    if (workers[i].status === 'idle' && queueLength > 0) {
      workers[i] = { ...workers[i], status: 'busy', progress: 0 }
      queueLength--
    }
  }

  queueLength = Math.max(0, Math.round(queueLength))

  // ── Metrics ──────────────────────────────────────────────────────────────

  const busyCount = workers.filter(w => w.status === 'busy').length
  const workerUtilization = workerCount > 0 ? Math.round((busyCount / workerCount) * 100) : 0
  const throughput = Math.round((processedThisTick * (1000 / TICK_MS)) * 10) / 10

  // Sync latency: always reflects what sync mode would suffer
  const syncQueueDepth = mode === 'sync'
    ? queueLength
    : Math.max(0, (trafficRate - workerCount * workerSpeed) * 1.5)
  const syncLatency = Math.round(BASE_SYNC_LATENCY_MS + syncQueueDepth * LATENCY_PER_QUEUED_MS)

  // Async latency: essentially flat (API just enqueues)
  const asyncLatency = BASE_ASYNC_LATENCY_MS + (droppedThisTick > 0 ? 3 : 0)

  const actualLatency = mode === 'sync' ? syncLatency : asyncLatency

  return {
    workers,
    queueLength,
    droppedThisTick,
    processedThisTick,
    failedThisTick,
    metrics: {
      tick,
      queueLength,
      syncLatency,
      asyncLatency,
      latency: actualLatency,
      throughput,
      droppedRequests: droppedThisTick,
      workerUtilization,
      failedJobs: failedThisTick,
      totalProcessed: totalProcessed + processedThisTick,
      totalDropped: totalDropped + droppedThisTick,
    },
  }
}
