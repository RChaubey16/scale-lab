'use client'

import { ServerState } from '../lib/simulationEngine'

interface Props {
  server: ServerState
  index: number
}

const BORDER_COLOR: Record<string, string> = {
  healthy:    'border-emerald-500',
  stressed:   'border-amber-400',
  overloaded: 'border-red-500',
}

const BG_COLOR: Record<string, string> = {
  healthy:    'bg-emerald-950/30',
  stressed:   'bg-amber-950/30',
  overloaded: 'bg-red-950/30',
}

const DOT_COLOR: Record<string, string> = {
  healthy:    'bg-emerald-400',
  stressed:   'bg-amber-400',
  overloaded: 'bg-red-400',
}

const BAR_COLOR: Record<string, string> = {
  healthy:    'bg-emerald-400',
  stressed:   'bg-amber-400',
  overloaded: 'bg-red-500',
}

const STATUS_TEXT: Record<string, string> = {
  healthy:    'text-emerald-400',
  stressed:   'text-amber-400',
  overloaded: 'text-red-400',
}

export function ServerNode({ server, index }: Props) {
  const isOverloaded = server.status === 'overloaded'

  return (
    <div
      className={`
        border rounded-lg p-3 font-mono text-xs transition-all duration-300 select-none
        ${BORDER_COLOR[server.status]}
        ${BG_COLOR[server.status]}
        ${isOverloaded ? 'animate-shake' : ''}
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-slate-300 font-semibold tracking-wide">SRV-{index + 1}</span>
        <span className={`w-2 h-2 rounded-full ${DOT_COLOR[server.status]}`} />
      </div>

      {/* CPU bar */}
      <div className="mb-2">
        <div className="flex justify-between text-slate-400 mb-1">
          <span>CPU</span>
          <span className="text-slate-200">{Math.round(server.cpuUsage)}%</span>
        </div>
        <div className="w-full h-1.5 bg-slate-700/60 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${BAR_COLOR[server.status]}`}
            style={{ width: `${Math.min(server.cpuUsage, 100)}%` }}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="flex justify-between text-slate-400">
        <span>
          Req:{' '}
          <span className="text-slate-200">{Math.round(server.activeRequests)}</span>
        </span>
        <span>
          Q:{' '}
          <span className={server.queueLength > 15 ? 'text-red-400' : 'text-slate-200'}>
            {Math.round(server.queueLength)}
          </span>
        </span>
      </div>

      {/* Status label */}
      <div className="mt-2 text-center">
        <span className={`text-xs capitalize font-semibold ${STATUS_TEXT[server.status]}`}>
          {server.status}
        </span>
      </div>
    </div>
  )
}
