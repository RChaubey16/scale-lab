'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useQueueSimulationStore } from '../../store/useQueueSimulationStore'

const CONCEPTS = [
  { label: 'Message Queues', desc: 'Decouple producers from consumers with a buffer' },
  { label: 'Async Processing', desc: 'API responds instantly; work happens independently' },
  { label: 'Backpressure', desc: 'What happens when consumers can\'t keep up' },
  { label: 'Worker Pools', desc: 'Scale consumers to drain queues faster' },
]

export function QueueHeader() {
  const pathname = usePathname()
  const { isRunning, metricsHistory, config } = useQueueSimulationStore()

  const latest = metricsHistory[metricsHistory.length - 1]
  const queueFill = latest ? latest.queueLength / config.maxQueueSize : 0
  const isOverloaded = queueFill > 0.85 && isRunning
  const hasDrops = (latest?.droppedRequests ?? 0) > 0 && isRunning

  return (
    <>
      <header className="shrink-0 border-b border-[#1a2a42] bg-[#070b15] relative overflow-hidden">
        {/* Subtle grid */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(#8b5cf6 1px, transparent 1px), linear-gradient(90deg, #8b5cf6 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        {/* Violet glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[200px] rounded-full bg-violet-600/8 blur-3xl"
        />

        <div className="relative max-w-screen-2xl mx-auto px-6 pt-5 pb-5">

          {/* Navigation tabs */}
          <div className="flex items-center gap-1 mb-5 border-b border-[#1a2a42] pb-4">
            <Link
              href="/"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                pathname === '/'
                  ? 'bg-blue-600/20 text-blue-300 border border-blue-600/40'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="8" width="3" height="7" rx="1" fill="currentColor" />
                <rect x="6" y="4" width="3" height="11" rx="1" fill="currentColor" />
                <rect x="11" y="1" width="3" height="14" rx="1" fill="currentColor" />
              </svg>
              Scaling Simulator
            </Link>
            <Link
              href="/queues"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                pathname === '/queues'
                  ? 'bg-violet-600/20 text-violet-300 border border-violet-600/40'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="2" width="14" height="3" rx="1.5" fill="currentColor" />
                <rect x="1" y="6.5" width="14" height="3" rx="1.5" fill="currentColor" />
                <rect x="1" y="11" width="14" height="3" rx="1.5" fill="currentColor" />
              </svg>
              Queue Simulator
            </Link>
          </div>

          {/* Top row: logo + status */}
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-600/15 border border-violet-500/30 flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 16 16" fill="none" className="text-violet-400">
                  <rect x="1" y="2" width="14" height="3" rx="1.5" fill="currentColor" />
                  <rect x="1" y="6.5" width="14" height="3" rx="1.5" fill="currentColor" />
                  <rect x="1" y="11" width="14" height="3" rx="1.5" fill="currentColor" />
                </svg>
              </div>
              <div>
                <div className="text-[10px] font-mono text-violet-500/70 tracking-[0.2em] uppercase mb-0.5">
                  Interactive Tool
                </div>
                <h1 className="text-xl font-bold text-slate-100 leading-none tracking-tight">
                  Queue Simulator
                </h1>
              </div>
            </div>

            {/* Status pills */}
            <div className="flex items-center gap-2 pt-1">
              {isRunning && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full bg-emerald-950/60 border border-emerald-700/50 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  RUNNING
                </span>
              )}
              {!isRunning && metricsHistory.length === 0 && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700/50 text-slate-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                  IDLE
                </span>
              )}
              {!isRunning && metricsHistory.length > 0 && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full bg-amber-950/50 border border-amber-700/50 text-amber-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  PAUSED
                </span>
              )}
              {isOverloaded && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full bg-red-950/60 border border-red-600/60 text-red-400 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                  OVERLOADED
                </span>
              )}
              {hasDrops && !isOverloaded && (
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full bg-amber-950/60 border border-amber-600/60 text-amber-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  DROPPING
                </span>
              )}
            </div>
          </div>

          <p className="text-sm text-slate-400 leading-relaxed max-w-2xl mb-5">
            Watch the difference between synchronous and asynchronous request handling. Toggle modes,
            adjust traffic, and see why message queues exist — not through definitions, but by
            observing what happens when systems hit their limits.
          </p>

          {/* Concept chips */}
          <div className="flex flex-wrap gap-2">
            {CONCEPTS.map(({ label, desc }) => (
              <div
                key={label}
                className="group flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0d1a2e] border border-[#1a2a42] hover:border-violet-700/50 transition-colors"
              >
                <span className="w-1 h-1 rounded-full bg-violet-500/60 group-hover:bg-violet-400 transition-colors shrink-0" />
                <span className="text-[11px] font-semibold text-slate-300 whitespace-nowrap">{label}</span>
                <span className="hidden sm:block text-[10px] text-slate-600 group-hover:text-slate-500 transition-colors border-l border-slate-700/50 pl-2 whitespace-nowrap">
                  {desc}
                </span>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Overload banner */}
      {isOverloaded && (
        <div className="shrink-0 bg-red-950/50 border-b border-red-700/40 px-6 py-2.5 flex items-center gap-3">
          <span className="text-lg">⚠️</span>
          <p className="text-sm text-red-300 font-medium">
            Queue near capacity — add workers, increase worker speed, or reduce traffic to recover.
          </p>
        </div>
      )}
    </>
  )
}
