import { create } from 'zustand'
import {
  simulateQueueTick,
  QueueConfig,
  WorkerState,
  QueueMetricsPoint,
} from '../lib/queueSimulationEngine'

const MAX_HISTORY = 60

export const DEFAULT_QUEUE_CONFIG: QueueConfig = {
  mode: 'async',
  trafficRate: 12,
  workerCount: 3,
  workerSpeed: 2,
  maxQueueSize: 50,
  failureProbability: 0,
  retryEnabled: false,
}

export const QUEUE_PRESETS: Record<string, { label: string; description: string; config: QueueConfig }> = {
  balanced: {
    label: 'Balanced Load',
    description: 'Async queue, workers keeping up steadily',
    config: { mode: 'async', trafficRate: 12, workerCount: 3, workerSpeed: 2, maxQueueSize: 50, failureProbability: 0, retryEnabled: false },
  },
  spike: {
    label: 'Traffic Spike',
    description: 'Burst of traffic overwhelms workers — queue absorbs it',
    config: { mode: 'async', trafficRate: 30, workerCount: 2, workerSpeed: 1, maxQueueSize: 100, failureProbability: 0, retryEnabled: false },
  },
  slowWorkers: {
    label: 'Slow Workers',
    description: 'Queue grows steadily — workers can\'t drain it',
    config: { mode: 'async', trafficRate: 20, workerCount: 2, workerSpeed: 1, maxQueueSize: 80, failureProbability: 0, retryEnabled: false },
  },
  overflow: {
    label: 'Queue Overflow',
    description: 'Tiny queue — watch requests get dropped',
    config: { mode: 'async', trafficRate: 25, workerCount: 2, workerSpeed: 2, maxQueueSize: 15, failureProbability: 0, retryEnabled: false },
  },
  fragile: {
    label: 'Fragile System',
    description: 'High failure rate with retries feeding back into queue',
    config: { mode: 'async', trafficRate: 15, workerCount: 4, workerSpeed: 2, maxQueueSize: 60, failureProbability: 35, retryEnabled: true },
  },
  syncCollapse: {
    label: 'Sync Collapse',
    description: 'No queue buffer — watch latency explode under load',
    config: { mode: 'sync', trafficRate: 25, workerCount: 2, workerSpeed: 1, maxQueueSize: 50, failureProbability: 0, retryEnabled: false },
  },
}

type QueueSimulationStore = {
  config: QueueConfig
  isRunning: boolean
  workers: WorkerState[]
  queueLength: number
  metricsHistory: QueueMetricsPoint[]
  tick: number
  totalProcessed: number
  totalDropped: number
  _intervalId: ReturnType<typeof setInterval> | null

  setConfig: (update: Partial<QueueConfig>) => void
  start: () => void
  stop: () => void
  reset: () => void
  applyPreset: (name: string) => void
}

export const useQueueSimulationStore = create<QueueSimulationStore>((set, get) => ({
  config: { ...DEFAULT_QUEUE_CONFIG },
  isRunning: false,
  workers: [],
  queueLength: 0,
  metricsHistory: [],
  tick: 0,
  totalProcessed: 0,
  totalDropped: 0,
  _intervalId: null,

  setConfig: (update) =>
    set((s) => ({ config: { ...s.config, ...update } })),

  start: () => {
    if (get().isRunning) return
    const id = setInterval(() => {
      const { config, workers, queueLength, tick, metricsHistory, totalProcessed, totalDropped } = get()
      const result = simulateQueueTick(config, workers, queueLength, tick, totalProcessed, totalDropped)
      set({
        workers: result.workers,
        queueLength: result.queueLength,
        tick: tick + 1,
        totalProcessed: result.metrics.totalProcessed,
        totalDropped: result.metrics.totalDropped,
        metricsHistory: [
          ...metricsHistory.slice(-(MAX_HISTORY - 1)),
          result.metrics,
        ],
      })
    }, 500)
    set({ isRunning: true, _intervalId: id })
  },

  stop: () => {
    const { _intervalId } = get()
    if (_intervalId !== null) clearInterval(_intervalId)
    set({ isRunning: false, _intervalId: null })
  },

  reset: () => {
    const { _intervalId } = get()
    if (_intervalId !== null) clearInterval(_intervalId)
    set({
      config: { ...DEFAULT_QUEUE_CONFIG },
      isRunning: false,
      workers: [],
      queueLength: 0,
      metricsHistory: [],
      tick: 0,
      totalProcessed: 0,
      totalDropped: 0,
      _intervalId: null,
    })
  },

  applyPreset: (name) => {
    const preset = QUEUE_PRESETS[name]
    if (preset) set({ config: { ...preset.config } })
  },
}))
