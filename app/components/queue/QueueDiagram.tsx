'use client'

import { useQueueSimulationStore } from '../../store/useQueueSimulationStore'
import { WorkerNode } from './WorkerNode'

// ── Animated flow arrow ──────────────────────────────────────────────────────
function FlowArrow({ active, label }: { active: boolean; label?: string }) {
  return (
    <div className="flex flex-col items-center gap-1 shrink-0 px-1">
      {label && (
        <span className="text-[9px] font-mono text-slate-600 whitespace-nowrap">{label}</span>
      )}
      <div className="flex items-center gap-0.5">
        <div className={`h-0.5 w-8 rounded-full ${active ? 'flow-active' : 'flow-idle'}`} />
        <svg width="6" height="6" viewBox="0 0 6 6" fill="none">
          <path d="M0 0L6 3L0 6Z" fill={active ? '#3b82f6' : '#1e3a5f'} />
        </svg>
      </div>
    </div>
  )
}

// ── Producer node ─────────────────────────────────────────────────────────────
function ProducerNode({ rps, active }: { rps: number; active: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div className={`w-16 h-16 rounded-xl border flex flex-col items-center justify-center gap-1 transition-colors ${
        active ? 'bg-blue-950/40 border-blue-700/50' : 'bg-[#0a1628] border-[#1a2a42]'
      }`}>
        {/* User icons */}
        <div className="flex items-end gap-0.5">
          {[0, 1, 2].map(i => (
            <div key={i} className={`flex flex-col items-center gap-0.5 transition-opacity ${
              active ? 'opacity-100' : 'opacity-40'
            }`} style={{ animationDelay: `${i * 0.15}s` }}>
              <div className={`w-2 h-2 rounded-full ${active ? 'bg-blue-400' : 'bg-slate-600'}`} style={{ height: 6 + i * 1 + 'px', width: 6 + i * 1 + 'px' }} />
              <div className={`w-2.5 h-1.5 rounded-sm ${active ? 'bg-blue-500/60' : 'bg-slate-700'}`} />
            </div>
          ))}
        </div>
        {active && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
      </div>
      <div className="text-center">
        <div className="text-[10px] font-semibold text-slate-400">Producers</div>
        <div className="text-[11px] font-mono font-bold text-blue-300">{rps} <span className="text-slate-500 font-normal text-[9px]">req/s</span></div>
      </div>
    </div>
  )
}

// ── API node ──────────────────────────────────────────────────────────────────
function ApiNode({ mode, active }: { mode: 'sync' | 'async'; active: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div className={`w-16 h-16 rounded-xl border flex flex-col items-center justify-center gap-1 transition-colors ${
        active
          ? mode === 'async'
            ? 'bg-violet-950/40 border-violet-700/50'
            : 'bg-amber-950/30 border-amber-700/40'
          : 'bg-[#0a1628] border-[#1a2a42]'
      }`}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className={
          active ? (mode === 'async' ? 'text-violet-400' : 'text-amber-400') : 'text-slate-600'
        }>
          <rect x="2" y="4" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 8h16" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="5" cy="6" r="0.8" fill="currentColor" />
          <circle cx="8" cy="6" r="0.8" fill="currentColor" />
        </svg>
        <span className={`text-[8px] font-mono font-bold ${
          active
            ? mode === 'async' ? 'text-violet-400' : 'text-amber-400'
            : 'text-slate-600'
        }`}>API</span>
      </div>
      <div className="text-center">
        <div className="text-[10px] font-semibold text-slate-400">API Layer</div>
        <div className={`text-[9px] font-mono px-1.5 py-0.5 rounded border mt-0.5 ${
          mode === 'async'
            ? 'text-violet-400 bg-violet-950/30 border-violet-700/40'
            : 'text-amber-400 bg-amber-950/30 border-amber-700/40'
        }`}>
          {mode === 'async' ? '~8ms' : 'blocking'}
        </div>
      </div>
    </div>
  )
}

// ── Queue box ─────────────────────────────────────────────────────────────────
function QueueBox({
  queueLength,
  maxQueueSize,
  active,
  mode,
}: {
  queueLength: number
  maxQueueSize: number
  active: boolean
  mode: 'sync' | 'async'
}) {
  const fillPct = maxQueueSize > 0 ? Math.min(1, queueLength / maxQueueSize) : 0
  const fillColor =
    fillPct > 0.85 ? '#ef4444' :
    fillPct > 0.60 ? '#f59e0b' :
    '#8b5cf6'

  const glowClass =
    fillPct > 0.85 ? 'glow-red' :
    fillPct > 0.60 ? 'glow-amber' :
    active && fillPct > 0 ? 'glow-violet' : ''

  const isBypassed = mode === 'sync'

  // Render message blocks (up to 30 visible blocks in a grid)
  const maxBlocks = 30
  const blocks = isBypassed ? 0 : Math.round(fillPct * maxBlocks)

  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div className={`w-24 rounded-xl border ${glowClass} transition-all duration-500 overflow-hidden ${
        isBypassed
          ? 'border-slate-700/30 bg-slate-900/30 opacity-50'
          : active
          ? 'border-violet-700/50 bg-[#0d0f1e]'
          : 'border-[#1a2a42] bg-[#0a1628]'
      }`} style={{ minHeight: 80 }}>

        {isBypassed ? (
          <div className="flex flex-col items-center justify-center h-full p-3 gap-1">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-slate-600">
              <path d="M3 8h10M10 5l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M3 4l10 8" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" opacity="0.4" />
            </svg>
            <span className="text-[9px] font-mono text-slate-600 text-center leading-tight">no buffer</span>
          </div>
        ) : (
          <>
            {/* Message blocks grid */}
            <div className="p-2 min-h-[56px] flex flex-wrap gap-0.5 items-end content-end">
              {Array.from({ length: blocks }, (_, i) => (
                <div
                  key={i}
                  className="w-3 h-2.5 rounded-sm transition-all duration-200"
                  style={{ backgroundColor: fillColor, opacity: 0.7 + (i / maxBlocks) * 0.3 }}
                />
              ))}
            </div>

            {/* Capacity bar */}
            <div className="mx-2 mb-1.5 h-1 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full queue-fill-bar transition-all duration-400"
                style={{ width: `${fillPct * 100}%`, backgroundColor: fillColor }}
              />
            </div>

            {/* Count */}
            <div className="px-2 pb-2 flex items-center justify-between">
              <span className="text-[9px] font-mono font-bold" style={{ color: fillColor }}>
                {queueLength}
              </span>
              <span className="text-[9px] font-mono text-slate-600">
                / {maxQueueSize}
              </span>
            </div>
          </>
        )}
      </div>

      <div className="text-center">
        <div className="text-[10px] font-semibold text-slate-400">
          {isBypassed ? 'Queue (bypassed)' : 'Message Queue'}
        </div>
        {!isBypassed && (
          <div className="text-[9px] font-mono text-slate-600 mt-0.5">
            {Math.round(fillPct * 100)}% full
          </div>
        )}
      </div>
    </div>
  )
}

// ── Workers column ────────────────────────────────────────────────────────────
function WorkersColumn({ workerCount, workerSpeed }: { workerCount: number; workerSpeed: number }) {
  const { workers } = useQueueSimulationStore()

  const displayWorkers = Array.from({ length: workerCount }, (_, i) =>
    workers[i] ?? { id: i, status: 'idle' as const, progress: 0, jobsCompleted: 0, failCount: 0 }
  )

  const busyCount = displayWorkers.filter(w => w.status === 'busy').length

  return (
    <div className="flex flex-col gap-2 shrink-0 min-w-[120px]">
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-[10px] font-semibold text-slate-400">Workers</span>
        <span className="text-[9px] font-mono text-slate-500">
          {busyCount}/{workerCount} busy
        </span>
      </div>
      {displayWorkers.map(worker => (
        <WorkerNode key={worker.id} worker={worker} workerSpeed={workerSpeed} />
      ))}
    </div>
  )
}

// ── Database node ─────────────────────────────────────────────────────────────
function DatabaseNode({ totalProcessed, active }: { totalProcessed: number; active: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div className={`w-16 rounded-xl border flex flex-col items-center justify-center gap-1 p-3 transition-colors ${
        active ? 'bg-emerald-950/30 border-emerald-700/40' : 'bg-[#0a1628] border-[#1a2a42]'
      }`} style={{ minHeight: 64 }}>
        {/* DB cylinder icon */}
        <svg width="20" height="22" viewBox="0 0 20 22" fill="none" className={active ? 'text-emerald-400' : 'text-slate-600'}>
          <ellipse cx="10" cy="4.5" rx="8" ry="2.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 4.5v13C2 19.1 5.6 21 10 21s8-1.9 8-3.5v-13" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 11c0 1.6 3.6 3 8 3s8-1.4 8-3" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
        </svg>
        {active && (
          <span className="text-[8px] font-mono text-emerald-500 animate-pulse">
            storing
          </span>
        )}
      </div>
      <div className="text-center">
        <div className="text-[10px] font-semibold text-slate-400">Database</div>
        <div className="text-[11px] font-mono font-bold text-emerald-400">
          {totalProcessed.toLocaleString()}
        </div>
        <div className="text-[9px] text-slate-600">processed</div>
      </div>
    </div>
  )
}

// ── Insight banner ────────────────────────────────────────────────────────────
function InsightBanner({
  queueLength,
  maxQueueSize,
  mode,
  isRunning,
  droppedRequests,
  workerUtilization,
  syncLatency,
}: {
  queueLength: number
  maxQueueSize: number
  mode: 'sync' | 'async'
  isRunning: boolean
  droppedRequests: number
  workerUtilization: number
  syncLatency: number
}) {
  if (!isRunning) return null

  const fillPct = maxQueueSize > 0 ? queueLength / maxQueueSize : 0

  if (droppedRequests > 0 && mode === 'async') {
    return (
      <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-red-950/30 border border-red-700/40 px-3 py-2.5">
        <span className="text-red-400 text-sm shrink-0">⚠</span>
        <p className="text-[11px] text-red-300 leading-relaxed">
          <span className="font-semibold">Queue is full — requests are being dropped.</span>{' '}
          The queue has reached its capacity limit. Increase queue size, add more workers, or reduce traffic.
        </p>
      </div>
    )
  }

  if (fillPct > 0.7 && mode === 'async') {
    return (
      <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-amber-950/25 border border-amber-700/40 px-3 py-2.5">
        <span className="text-amber-400 text-sm shrink-0">→</span>
        <p className="text-[11px] text-amber-200/80 leading-relaxed">
          <span className="font-semibold">Workers can&apos;t keep up with incoming traffic.</span>{' '}
          The queue is absorbing the burst — but it has limits. Consider adding workers to drain it faster.
        </p>
      </div>
    )
  }

  if (mode === 'sync' && syncLatency > 500) {
    return (
      <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-amber-950/25 border border-amber-700/40 px-3 py-2.5">
        <span className="text-amber-400 text-sm shrink-0">⏱</span>
        <p className="text-[11px] text-amber-200/80 leading-relaxed">
          <span className="font-semibold">Latency is climbing.</span>{' '}
          In synchronous mode, requests wait directly for a free worker. No buffer exists to absorb spikes.
        </p>
      </div>
    )
  }

  if (mode === 'async' && workerUtilization === 100) {
    return (
      <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-violet-950/20 border border-violet-700/30 px-3 py-2.5">
        <span className="text-violet-400 text-sm shrink-0">⚡</span>
        <p className="text-[11px] text-violet-200/80 leading-relaxed">
          <span className="font-semibold">All workers are busy processing.</span>{' '}
          The queue is acting as a buffer — API still responds instantly, work happens in the background.
        </p>
      </div>
    )
  }

  if (mode === 'sync') {
    return (
      <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-[#0d1a2e] border border-[#1a2a42] px-3 py-2.5">
        <span className="text-slate-400 text-sm shrink-0">ℹ</span>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          <span className="font-semibold">Synchronous mode:</span>{' '}
          Requests are directly coupled to workers. Increase traffic to see latency explode.
        </p>
      </div>
    )
  }

  return (
    <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-[#0d1a2e] border border-[#1a2a42] px-3 py-2.5">
      <span className="text-emerald-400 text-sm shrink-0">✓</span>
      <p className="text-[11px] text-slate-400 leading-relaxed">
        <span className="font-semibold">System healthy.</span>{' '}
        Workers are draining the queue faster than traffic is arriving. Try increasing traffic or reducing workers.
      </p>
    </div>
  )
}

// ── Main diagram ──────────────────────────────────────────────────────────────
export function QueueDiagram() {
  const { config, isRunning, queueLength, metricsHistory, totalProcessed } = useQueueSimulationStore()

  const latest = metricsHistory[metricsHistory.length - 1]
  const droppedRequests = latest?.droppedRequests ?? 0
  const workerUtilization = latest?.workerUtilization ?? 0
  const syncLatency = latest?.syncLatency ?? 120

  return (
    <div className="rounded-xl border border-[#1a2a42] bg-[#0a1628]/80 backdrop-blur-sm overflow-hidden">

      {/* Header */}
      <div className="px-4 py-3 border-b border-[#1a2a42] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
          <span className="text-xs font-semibold text-slate-300 tracking-wide">System Architecture</span>
        </div>
        <div className={`flex items-center gap-1.5 text-[10px] font-mono px-2 py-1 rounded border ${
          config.mode === 'async'
            ? 'text-violet-400 border-violet-700/40 bg-violet-950/30'
            : 'text-amber-400 border-amber-700/40 bg-amber-950/30'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'animate-pulse' : ''} ${
            config.mode === 'async' ? 'bg-violet-400' : 'bg-amber-400'
          }`} />
          {config.mode === 'async' ? 'ASYNC MODE' : 'SYNC MODE'}
        </div>
      </div>

      {/* Flow diagram */}
      <div className="p-4">
        {/* Scrollable horizontal flow */}
        <div className="overflow-x-auto pb-2">
          <div className="flex items-center gap-1 min-w-max">

            {/* Producers */}
            <ProducerNode rps={config.trafficRate} active={isRunning} />

            <FlowArrow active={isRunning} label="requests" />

            {/* API */}
            <ApiNode mode={config.mode} active={isRunning} />

            {/* Queue arrow — different label based on mode */}
            <FlowArrow
              active={isRunning}
              label={config.mode === 'async' ? 'enqueue' : 'wait'}
            />

            {/* Queue box */}
            <QueueBox
              queueLength={queueLength}
              maxQueueSize={config.maxQueueSize}
              active={isRunning}
              mode={config.mode}
            />

            <FlowArrow active={isRunning} label="dequeue" />

            {/* Workers */}
            <WorkersColumn workerCount={config.workerCount} workerSpeed={config.workerSpeed} />

            <FlowArrow active={isRunning} label="persist" />

            {/* Database */}
            <DatabaseNode totalProcessed={totalProcessed} active={isRunning} />

          </div>
        </div>

        {/* Insight banner */}
        <InsightBanner
          queueLength={queueLength}
          maxQueueSize={config.maxQueueSize}
          mode={config.mode}
          isRunning={isRunning}
          droppedRequests={droppedRequests}
          workerUtilization={workerUtilization}
          syncLatency={syncLatency}
        />
      </div>

      {/* Bottom stats bar */}
      <div className="border-t border-[#1a2a42] px-4 py-2.5 grid grid-cols-4 gap-3">
        {[
          { label: 'Queue', value: `${queueLength} / ${config.mode === 'async' ? config.maxQueueSize : config.workerCount * 4}`, color: queueLength > 0 ? 'text-violet-300' : 'text-slate-500' },
          { label: 'Workers', value: `${config.workerCount} × ${config.workerSpeed}x`, color: 'text-slate-300' },
          { label: 'Traffic', value: `${config.trafficRate} req/s`, color: 'text-blue-300' },
          { label: 'Mode', value: config.mode.toUpperCase(), color: config.mode === 'async' ? 'text-violet-300' : 'text-amber-300' },
        ].map(({ label, value, color }) => (
          <div key={label} className="text-center">
            <div className="text-[9px] font-mono text-slate-600 uppercase tracking-wide">{label}</div>
            <div className={`text-[11px] font-mono font-semibold mt-0.5 ${color}`}>{value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
