'use client'

import { ControlsPanel } from './ControlsPanel'
import { SystemDiagram } from './SystemDiagram'
import { MetricsDashboard } from './MetricsDashboard'
import { useSimulationStore } from '../store/useSimulationStore'

export function ScalingSimulator() {
  const { isRunning, metricsHistory } = useSimulationStore()

  const latest    = metricsHistory[metricsHistory.length - 1]
  const errorRate = latest?.errorRate ?? 0
  const isInCrisis = errorRate > 20

  return (
    <div className="min-h-screen text-slate-100 font-sans flex flex-col">

      {/* ── Header ──────────────────────────────────────────── */}
      <header className="shrink-0 border-b border-[#1a2a42] bg-[#070b15]/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-screen-2xl mx-auto px-6 py-3.5 flex items-center gap-4">
          {/* Logo mark */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center shrink-0">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-blue-400">
                <rect x="1" y="8" width="3" height="7" rx="1" fill="currentColor" />
                <rect x="6" y="4" width="3" height="11" rx="1" fill="currentColor" />
                <rect x="11" y="1" width="3" height="14" rx="1" fill="currentColor" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-100 leading-none">
                Scaling Simulator
              </h1>
              <p className="text-[10px] text-slate-600 mt-0.5 leading-none">
                Horizontal · Vertical · Bottlenecks
              </p>
            </div>
          </div>

          {/* Status pills */}
          <div className="ml-auto flex items-center gap-2">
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
            {isInCrisis && (
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full bg-red-950/60 border border-red-600/60 text-red-400 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                CRISIS
              </span>
            )}
          </div>
        </div>
      </header>

      {/* ── Crisis banner ───────────────────────────────────── */}
      {isInCrisis && (
        <div className="shrink-0 bg-red-950/50 border-b border-red-700/40 px-6 py-2.5 flex items-center gap-3">
          <span className="text-lg">🚨</span>
          <p className="text-sm text-red-300 font-medium">
            System crisis — error rate at <span className="font-bold text-red-200">{errorRate}%</span>.
            Add servers, reduce traffic, or increase DB capacity to recover.
          </p>
        </div>
      )}

      {/* ── Main content ────────────────────────────────────── */}
      <main className="flex-1 flex flex-col lg:flex-row gap-4 p-4 max-w-screen-2xl mx-auto w-full">

        {/* Left sidebar */}
        <aside className="w-full lg:w-80 xl:w-88 shrink-0 lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto">
          <ControlsPanel />
        </aside>

        {/* Right panel */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          <SystemDiagram />
          <MetricsDashboard />
        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────────── */}
      <footer className="shrink-0 border-t border-[#1a2a42] px-6 py-3">
        <div className="max-w-screen-2xl mx-auto flex items-center gap-6 text-[10px] text-slate-700">
          <span>💡 Try <strong className="text-slate-600">Black Friday</strong> to see a DB bottleneck that server scaling can't fix.</span>
          <span className="hidden sm:block">·</span>
          <span className="hidden sm:block">Simulation ticks every 500ms · Last 60 ticks shown</span>
        </div>
      </footer>
    </div>
  )
}
