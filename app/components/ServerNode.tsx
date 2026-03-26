'use client'

import { ServerState } from '../lib/simulationEngine'

interface Props {
  server: ServerState
  index: number
}

const STATUS_CONFIG = {
  healthy: {
    border:   'border-emerald-500/50',
    bg:       'bg-emerald-950/20',
    glow:     '',
    dot:      'bg-emerald-400',
    cpuBar:   'bg-emerald-400',
    text:     'text-emerald-400',
    badge:    'bg-emerald-950 text-emerald-300 border border-emerald-700/50',
  },
  stressed: {
    border:   'border-amber-500/60',
    bg:       'bg-amber-950/20',
    glow:     'glow-amber',
    dot:      'bg-amber-400',
    cpuBar:   'bg-amber-400',
    text:     'text-amber-400',
    badge:    'bg-amber-950 text-amber-300 border border-amber-700/50',
  },
  overloaded: {
    border:   'border-red-500/70',
    bg:       'bg-red-950/20',
    glow:     'glow-red animate-shake',
    dot:      'bg-red-400',
    cpuBar:   'bg-red-500',
    text:     'text-red-400',
    badge:    'bg-red-950 text-red-300 border border-red-700/50',
  },
}

export function ServerNode({ server, index }: Props) {
  const cfg = STATUS_CONFIG[server.status]
  const cpuPct = Math.min(server.cpuUsage, 100)

  // Queue bar: 0–50 mapped to 0–100%, red at 20+
  const queuePct = Math.min((server.queueLength / 50) * 100, 100)
  const queueBarColor =
    server.queueLength === 0 ? 'bg-slate-700'
    : server.queueLength >= 20 ? 'bg-red-500'
    : server.queueLength >= 8  ? 'bg-amber-400'
    : 'bg-blue-500'

  return (
    <div
      className={`
        relative border rounded-xl overflow-hidden transition-all duration-300 select-none
        ${cfg.border} ${cfg.bg} ${cfg.glow}
      `}
      style={{ minWidth: 120 }}
    >
      {/* Top accent bar */}
      <div className={`h-0.5 w-full ${cfg.cpuBar} opacity-80`} />

      <div className="p-3 flex flex-col gap-2.5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${cfg.dot} shrink-0`} />
            <span className="text-xs font-bold text-slate-200 tracking-wider font-mono">
              SRV-{index + 1}
            </span>
          </div>
          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md uppercase tracking-wide ${cfg.badge}`}>
            {server.status}
          </span>
        </div>

        {/* CPU */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">CPU</span>
            <span className={`text-xs font-mono font-bold ${cpuPct >= 95 ? 'text-red-400' : cpuPct >= 65 ? 'text-amber-400' : 'text-slate-300'}`}>
              {Math.round(cpuPct)}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${cfg.cpuBar}`}
              style={{ width: `${cpuPct}%` }}
            />
          </div>
        </div>

        {/* Queue Depth — the key metric */}
        <div className="rounded-lg bg-slate-900/60 border border-slate-700/40 p-2">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider">Queue Depth</span>
            <span className={`text-sm font-mono font-bold leading-none ${
              server.queueLength >= 20 ? 'text-red-400'
              : server.queueLength >= 8 ? 'text-amber-400'
              : 'text-slate-400'
            }`}>
              {Math.round(server.queueLength)}
            </span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${queueBarColor}`}
              style={{ width: `${queuePct}%` }}
            />
          </div>
        </div>

        {/* Active requests */}
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider">Active Reqs</span>
          <span className="text-xs font-mono text-slate-300">
            {Math.round(server.activeRequests)}<span className="text-slate-600">/s</span>
          </span>
        </div>
      </div>
    </div>
  )
}
