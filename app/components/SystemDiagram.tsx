'use client'

import { useSimulationStore } from '../store/useSimulationStore'
import { ServerNode } from './ServerNode'

export function SystemDiagram() {
  const { config, isRunning, servers, dbQueueLength } = useSimulationStore()
  const { numServers, loadBalancerEnabled, dbCapacity, rps } = config

  const dbLoad = dbCapacity > 0 ? rps / dbCapacity : 2
  const dbStatus =
    dbLoad >= 0.95 ? 'overloaded'
    : dbLoad >= 0.65 ? 'stressed'
    : 'healthy'

  const displayServers =
    servers.length > 0
      ? servers
      : Array.from({ length: numServers }, (_, i) => ({
          id: i, cpuUsage: 0, activeRequests: 0, queueLength: 0,
          status: 'healthy' as const,
        }))

  return (
    <div className="bg-[#0d1526] border border-[#1a2a42] rounded-2xl p-6">
      {/* Section header */}
      <div className="flex items-center gap-2 mb-6">
        <div className="w-1 h-4 rounded-full bg-blue-500" />
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
          System Architecture
        </h2>
        {isRunning && (
          <span className="ml-auto text-[10px] font-mono text-emerald-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            LIVE
          </span>
        )}
      </div>

      {/* Diagram */}
      <div className="flex items-center gap-4 overflow-x-auto pb-2 min-h-30">

        {/* Users node */}
        <DiagramNode label="Users" active={isRunning}>
          <div className="flex flex-col items-center gap-1">
            <span className="text-3xl leading-none">👥</span>
            <span className={`text-xs font-mono font-bold leading-none ${rps > 200 ? 'text-amber-400' : 'text-blue-400'}`}>
              {rps}
            </span>
            <span className="text-[9px] text-slate-600 uppercase tracking-wider">rps</span>
          </div>
        </DiagramNode>

        <FlowArrow active={isRunning} label={`${rps} rps`} />

        {/* Load Balancer */}
        {loadBalancerEnabled ? (
          <>
            <DiagramNode label="Load Balancer" active={isRunning} color="blue">
              <div className="flex flex-col items-center gap-1">
                <LBIcon />
                <span className="text-[10px] text-blue-400 font-mono font-semibold">LB</span>
              </div>
            </DiagramNode>
            <FlowArrow active={isRunning} label={numServers > 1 ? `÷${numServers}` : ''} />
          </>
        ) : (
          <FlowArrow active={isRunning} label="no LB" warn />
        )}

        {/* Servers cluster */}
        <div className="flex flex-col items-start gap-2 shrink-0">
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${Math.min(numServers, 4)}, minmax(120px, 1fr))` }}
          >
            {displayServers.map((srv, i) => (
              <ServerNode key={srv.id} server={srv} index={i} />
            ))}
          </div>
          <p className="text-[10px] text-slate-600 pl-1 uppercase tracking-wider">
            {numServers} server{numServers !== 1 ? 's' : ''}
            {' · '}
            {numServers * 50 * config.verticalScale} rps capacity
          </p>
        </div>

        <FlowArrow active={isRunning} />

        {/* Database node */}
        <div className="flex flex-col items-center gap-2 shrink-0">
          <div
            className={`
              relative w-24 rounded-xl border flex flex-col items-center justify-center gap-1.5 py-4 px-3
              transition-all duration-500
              ${dbStatus === 'healthy'    ? 'bg-emerald-950/30 border-emerald-600/40' : ''}
              ${dbStatus === 'stressed'   ? 'bg-amber-950/30 border-amber-500/50' : ''}
              ${dbStatus === 'overloaded' ? 'bg-red-950/30 border-red-500/60 animate-db-pulse' : ''}
            `}
          >
            {/* DB fill indicator */}
            <div className="absolute bottom-0 left-0 right-0 h-1 rounded-b-xl overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  dbStatus === 'overloaded' ? 'bg-red-500' :
                  dbStatus === 'stressed'   ? 'bg-amber-400' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(dbLoad * 100, 100)}%` }}
              />
            </div>

            <DatabaseIcon className={
              dbStatus === 'overloaded' ? 'text-red-400' :
              dbStatus === 'stressed'   ? 'text-amber-400' : 'text-emerald-400'
            } />

            <div className="text-center">
              <p className={`text-xs font-mono font-bold ${
                dbStatus === 'overloaded' ? 'text-red-400' :
                dbStatus === 'stressed'   ? 'text-amber-400' : 'text-emerald-400'
              }`}>{dbCapacity}/s</p>
              <p className="text-[9px] text-slate-600 uppercase tracking-wider">cap</p>
            </div>

            {dbQueueLength > 0 && (
              <div className="flex items-center gap-1 bg-red-950/60 border border-red-700/50 rounded-md px-1.5 py-0.5">
                <span className="text-[9px] text-red-400 font-mono font-bold uppercase tracking-wider">Q</span>
                <span className="text-xs text-red-300 font-mono font-bold">{dbQueueLength}</span>
              </div>
            )}
          </div>
          <span className="text-[10px] text-slate-600 uppercase tracking-wider">Database</span>
        </div>
      </div>

      {/* Alerts */}
      <div className="mt-5 flex flex-col gap-2">
        {dbStatus !== 'healthy' && isRunning && (
          <Alert
            variant={dbStatus === 'overloaded' ? 'error' : 'warning'}
            message={
              dbStatus === 'overloaded'
                ? 'Database bottleneck — DB queue building. Scaling servers won\'t help — the DB is the ceiling.'
                : 'Database under pressure — approaching capacity limit.'
            }
          />
        )}
        {!loadBalancerEnabled && numServers > 1 && (
          <Alert
            variant="warning"
            message="No load balancer — all traffic hits Server 1. Extra servers are idle."
          />
        )}
      </div>
    </div>
  )
}

/* ── Sub-components ─────────────────────────────────────────── */

function DiagramNode({
  label,
  active,
  color = 'default',
  children,
}: {
  label: string
  active: boolean
  color?: 'default' | 'blue'
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-2 shrink-0">
      <div
        className={`
          w-20 h-20 rounded-xl flex items-center justify-center
          border transition-all duration-300
          ${color === 'blue'
            ? 'bg-blue-950/40 border-blue-600/50'
            : 'bg-slate-800/80 border-slate-700/60'}
          ${active ? 'shadow-lg shadow-blue-950/50' : ''}
        `}
      >
        {children}
      </div>
      <span className="text-[10px] text-slate-500 uppercase tracking-wider whitespace-nowrap">{label}</span>
    </div>
  )
}

function FlowArrow({ active, label, warn }: { active: boolean; label?: string; warn?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1 shrink-0">
      <div className="flex items-center w-12">
        <div
          className={`flex-1 h-0.75 rounded-l-full transition-all duration-300 ${active ? 'flow-active' : 'flow-idle'}`}
        />
        <svg
          width="8"
          height="12"
          viewBox="0 0 8 12"
          fill="none"
          className="shrink-0"
        >
          <path d="M0 0L8 6L0 12" fill={active ? '#3b82f6' : '#1e3a5f'} />
        </svg>
      </div>
      {label && (
        <span className={`text-[9px] font-mono ${warn ? 'text-amber-500' : 'text-slate-600'}`}>
          {label}
        </span>
      )}
    </div>
  )
}

function Alert({ variant, message }: { variant: 'error' | 'warning'; message: string }) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs border ${
        variant === 'error'
          ? 'bg-red-950/30 border-red-500/30 text-red-300'
          : 'bg-amber-950/30 border-amber-500/30 text-amber-300'
      }`}
    >
      <span className="shrink-0 mt-px">{variant === 'error' ? '⚠' : '⚡'}</span>
      <p className="leading-relaxed">{message}</p>
    </div>
  )
}

function LBIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" className="text-blue-400">
      <circle cx="12" cy="4"  r="2.5" fill="currentColor" />
      <circle cx="4"  cy="20" r="2.5" fill="currentColor" />
      <circle cx="20" cy="20" r="2.5" fill="currentColor" />
      <line x1="12" y1="6.5" x2="4"  y2="17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="12" y1="6.5" x2="20" y2="17.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function DatabaseIcon({ className }: { className?: string }) {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" className={className}>
      <ellipse cx="12" cy="5"  rx="9" ry="3"   stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 5v6c0 1.657 4.03 3 9 3s9-1.343 9-3V5"  stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 11v6c0 1.657 4.03 3 9 3s9-1.343 9-3v-6" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}
