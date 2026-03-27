'use client'

import { useQueueSimulationStore, QUEUE_PRESETS } from '../../store/useQueueSimulationStore'

const TRACK_BG = '#1e3356'
const TRACK_COLOR = '#8b5cf6'
const TRACK_COLOR_DANGER = '#ef4444'

function sliderBg(value: number, min: number, max: number, color = TRACK_COLOR) {
  const pct = ((value - min) / (max - min)) * 100
  return `linear-gradient(to right, ${color} ${pct}%, ${TRACK_BG} ${pct}%)`
}

export function QueueControlsPanel() {
  const { config, isRunning, metricsHistory, setConfig, start, stop, reset, applyPreset } = useQueueSimulationStore()

  return (
    <div className="rounded-xl border border-[#1a2a42] bg-[#0a1628]/80 backdrop-blur-sm overflow-hidden">

      {/* Header */}
      <div className="px-4 py-3 border-b border-[#1a2a42] flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
        <span className="text-xs font-semibold text-slate-300 tracking-wide">Configuration</span>
      </div>

      <div className="p-4 space-y-5">

        {/* ── Mode Toggle ─────────────────────────────────────────── */}
        <div>
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-2">
            Processing Mode
          </div>
          <div className="grid grid-cols-2 gap-1.5 bg-[#070b15] p-1 rounded-lg border border-[#1a2a42]">
            <button
              onClick={() => setConfig({ mode: 'sync' })}
              className={`py-2 px-3 rounded-md text-[11px] font-semibold transition-all ${
                config.mode === 'sync'
                  ? 'bg-amber-600/20 text-amber-300 border border-amber-600/40 shadow-sm'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Synchronous
            </button>
            <button
              onClick={() => setConfig({ mode: 'async' })}
              className={`py-2 px-3 rounded-md text-[11px] font-semibold transition-all ${
                config.mode === 'async'
                  ? 'bg-violet-600/20 text-violet-300 border border-violet-600/40 shadow-sm'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Asynchronous
            </button>
          </div>
          <p className="text-[10px] text-slate-600 mt-1.5 leading-relaxed">
            {config.mode === 'sync'
              ? 'Requests wait directly for a free worker. No buffer.'
              : 'API enqueues instantly. Workers drain independently.'}
          </p>
        </div>

        {/* ── Presets ─────────────────────────────────────────────── */}
        <div>
          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-2">
            Scenarios
          </div>
          <div className="space-y-1">
            {Object.entries(QUEUE_PRESETS).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => applyPreset(key)}
                className="w-full text-left px-3 py-2 rounded-lg bg-[#0d1a2e] border border-[#1a2a42] hover:border-violet-700/50 hover:bg-[#111f38] transition-all group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-300 group-hover:text-violet-300 transition-colors">
                    {preset.label}
                  </span>
                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${
                    preset.config.mode === 'sync'
                      ? 'text-amber-500 bg-amber-950/40 border-amber-700/40'
                      : 'text-violet-500 bg-violet-950/40 border-violet-700/40'
                  }`}>
                    {preset.config.mode}
                  </span>
                </div>
                <p className="text-[10px] text-slate-600 group-hover:text-slate-500 mt-0.5 leading-tight">
                  {preset.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* ── Divider ──────────────────────────────────────────────── */}
        <div className="border-t border-[#1a2a42]" />

        {/* ── Traffic Rate ─────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              Incoming Traffic
            </span>
            <span className="text-xs font-mono font-bold text-violet-300">
              {config.trafficRate} <span className="text-slate-500 font-normal">req/s</span>
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={50}
            step={1}
            value={config.trafficRate}
            onChange={(e) => setConfig({ trafficRate: Number(e.target.value) })}
            className="w-full appearance-none cursor-pointer"
            style={{ background: sliderBg(config.trafficRate, 1, 50) }}
          />
          <div className="flex justify-between text-[9px] font-mono text-slate-600 mt-1">
            <span>1</span><span>50 req/s</span>
          </div>
        </div>

        {/* ── Worker Count ─────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              Workers
            </span>
            <span className="text-xs font-mono font-bold text-violet-300">
              {config.workerCount}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {/* Visual worker count */}
            <div className="flex items-center gap-1 flex-1">
              {Array.from({ length: 8 }, (_, i) => (
                <div
                  key={i}
                  className={`h-5 flex-1 rounded-sm transition-colors ${
                    i < config.workerCount
                      ? 'bg-violet-600/60 border border-violet-500/40'
                      : 'bg-slate-800 border border-slate-700/30'
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-1 shrink-0">
              <button
                onClick={() => setConfig({ workerCount: Math.max(1, config.workerCount - 1) })}
                className="w-6 h-6 rounded bg-slate-800 border border-slate-700/50 text-slate-400 hover:bg-slate-700 hover:text-slate-200 text-xs font-mono transition-colors"
              >
                −
              </button>
              <button
                onClick={() => setConfig({ workerCount: Math.min(8, config.workerCount + 1) })}
                className="w-6 h-6 rounded bg-slate-800 border border-slate-700/50 text-slate-400 hover:bg-slate-700 hover:text-slate-200 text-xs font-mono transition-colors"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* ── Worker Speed ─────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              Worker Speed
            </span>
            <span className="text-xs font-mono font-bold text-violet-300">
              {config.workerSpeed}× <span className="text-slate-500 font-normal">({config.workerSpeed} job/s)</span>
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={config.workerSpeed}
            onChange={(e) => setConfig({ workerSpeed: Number(e.target.value) })}
            className="w-full appearance-none cursor-pointer"
            style={{ background: sliderBg(config.workerSpeed, 1, 5) }}
          />
          <div className="flex justify-between text-[9px] font-mono text-slate-600 mt-1">
            <span>Slow</span><span>Fast</span>
          </div>
        </div>

        {/* ── Queue Size (async only) ───────────────────────────────── */}
        {config.mode === 'async' && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                Queue Capacity
              </span>
              <span className="text-xs font-mono font-bold text-violet-300">
                {config.maxQueueSize} <span className="text-slate-500 font-normal">msgs</span>
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={200}
              step={5}
              value={config.maxQueueSize}
              onChange={(e) => setConfig({ maxQueueSize: Number(e.target.value) })}
              className="w-full appearance-none cursor-pointer"
              style={{ background: sliderBg(config.maxQueueSize, 10, 200) }}
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-600 mt-1">
              <span>10</span><span>200</span>
            </div>
          </div>
        )}

        {/* ── Failure Probability ──────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
              Failure Chance
            </span>
            <span className="text-xs font-mono font-bold text-violet-300">
              {config.failureProbability}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={50}
            step={5}
            value={config.failureProbability}
            onChange={(e) => setConfig({ failureProbability: Number(e.target.value) })}
            className="w-full appearance-none cursor-pointer"
            style={{ background: sliderBg(config.failureProbability, 0, 50, config.failureProbability > 20 ? TRACK_COLOR_DANGER : TRACK_COLOR) }}
          />
          <div className="flex justify-between text-[9px] font-mono text-slate-600 mt-1">
            <span>0%</span><span>50%</span>
          </div>
        </div>

        {/* ── Retry Toggle ─────────────────────────────────────────── */}
        {config.mode === 'async' && config.failureProbability > 0 && (
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                Retry Failed Jobs
              </div>
              <p className="text-[10px] text-slate-600 mt-0.5">
                Re-queue on failure (backpressure loop)
              </p>
            </div>
            <button
              onClick={() => setConfig({ retryEnabled: !config.retryEnabled })}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors shrink-0 ${
                config.retryEnabled ? 'bg-violet-600' : 'bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  config.retryEnabled ? 'translate-x-4.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        )}

        {/* ── Divider ──────────────────────────────────────────────── */}
        <div className="border-t border-[#1a2a42]" />

        {/* ── Actions ─────────────────────────────────────────────── */}
        <div className="flex flex-col gap-2">
          {!isRunning ? (
            <button
              onClick={start}
              className="w-full py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <span className="w-2 h-2 rounded-full bg-white/70" />
              Run Simulation
            </button>
          ) : (
            <button
              onClick={stop}
              className="w-full py-2.5 rounded-lg bg-amber-600/80 hover:bg-amber-500/80 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <span className="w-2 h-2 bg-white/70 rounded-sm" />
              Pause
            </button>
          )}
          <button
            onClick={reset}
            className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 text-xs font-semibold transition-colors border border-slate-700/50"
          >
            Reset
          </button>
        </div>

        {/* ── Worker throughput hint ───────────────────────────────── */}
        <div className="rounded-lg bg-[#070b15] border border-[#1a2a42] p-3">
          <div className="text-[10px] font-mono text-slate-500 mb-1">System Capacity</div>
          <div className="text-xs font-mono">
            <span className="text-violet-300">{config.workerCount * config.workerSpeed}</span>
            <span className="text-slate-500"> jobs/s max   vs   </span>
            <span className={config.trafficRate > config.workerCount * config.workerSpeed ? 'text-red-400' : 'text-emerald-400'}>
              {config.trafficRate}
            </span>
            <span className="text-slate-500"> req/s in</span>
          </div>
          <div className={`text-[10px] mt-1 ${
            config.trafficRate > config.workerCount * config.workerSpeed
              ? 'text-red-500'
              : 'text-emerald-600'
          }`}>
            {config.trafficRate > config.workerCount * config.workerSpeed
              ? `▲ ${config.trafficRate - config.workerCount * config.workerSpeed} req/s overflow`
              : `▼ ${config.workerCount * config.workerSpeed - config.trafficRate} req/s headroom`}
          </div>
        </div>

      </div>
    </div>
  )
}
