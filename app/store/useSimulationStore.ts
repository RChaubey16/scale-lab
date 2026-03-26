import { create } from 'zustand'
import { simulateTick, SimulationConfig, ServerState, MetricsPoint } from '../lib/simulationEngine'

const MAX_HISTORY = 60

export const DEFAULT_CONFIG: SimulationConfig = {
  rps: 30,
  numServers: 2,
  verticalScale: 1,
  loadBalancerEnabled: true,
  dbCapacity: 200,
}

export const PRESETS: Record<string, { label: string; config: SimulationConfig; description: string }> = {
  startup: {
    label: 'Startup',
    description: 'Small app, single server, low traffic',
    config: { rps: 20, numServers: 1, verticalScale: 1, loadBalancerEnabled: false, dbCapacity: 200 },
  },
  spike: {
    label: 'Traffic Spike',
    description: 'Sudden surge overwhelms underpowered setup',
    config: { rps: 200, numServers: 2, verticalScale: 1, loadBalancerEnabled: true, dbCapacity: 200 },
  },
  blackfriday: {
    label: 'Black Friday',
    description: 'Massive load — DB becomes the bottleneck',
    config: { rps: 400, numServers: 5, verticalScale: 2, loadBalancerEnabled: true, dbCapacity: 120 },
  },
  optimized: {
    label: 'Optimized',
    description: 'Well-scaled system handling heavy traffic',
    config: { rps: 250, numServers: 7, verticalScale: 3, loadBalancerEnabled: true, dbCapacity: 600 },
  },
}

type SimulationStore = {
  config: SimulationConfig
  isRunning: boolean
  servers: ServerState[]
  dbQueueLength: number
  metricsHistory: MetricsPoint[]
  tick: number
  _intervalId: ReturnType<typeof setInterval> | null

  setConfig: (update: Partial<SimulationConfig>) => void
  start: () => void
  stop: () => void
  reset: () => void
  addServer: () => void
  removeServer: () => void
  applyPreset: (name: string) => void
}

export const useSimulationStore = create<SimulationStore>((set, get) => ({
  config: { ...DEFAULT_CONFIG },
  isRunning: false,
  servers: [],
  dbQueueLength: 0,
  metricsHistory: [],
  tick: 0,
  _intervalId: null,

  setConfig: (update) =>
    set((s) => ({ config: { ...s.config, ...update } })),

  start: () => {
    if (get().isRunning) return
    const id = setInterval(() => {
      const { config, servers, tick, metricsHistory, dbQueueLength } = get()
      const result = simulateTick(config, servers, tick, dbQueueLength)
      set({
        servers: result.servers,
        dbQueueLength: result.dbQueueLength,
        tick: tick + 1,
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
      config: { ...DEFAULT_CONFIG },
      isRunning: false,
      servers: [],
      dbQueueLength: 0,
      metricsHistory: [],
      tick: 0,
      _intervalId: null,
    })
  },

  addServer: () =>
    set((s) => ({
      config: { ...s.config, numServers: Math.min(s.config.numServers + 1, 8) },
    })),

  removeServer: () =>
    set((s) => ({
      config: { ...s.config, numServers: Math.max(s.config.numServers - 1, 1) },
    })),

  applyPreset: (name) => {
    const preset = PRESETS[name]
    if (preset) set({ config: { ...preset.config } })
  },
}))
