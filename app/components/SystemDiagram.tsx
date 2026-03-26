'use client'

import { useSimulationStore } from '../store/useSimulationStore'
import { ServerNode } from './ServerNode'

export function SystemDiagram() {
  const { config, isRunning, servers, dbQueueLength } = useSimulationStore()
  const { numServers, loadBalancerEnabled, dbCapacity, rps } = config

  const dbLoad = dbCapacity > 0 ? Math.min(rps / dbCapacity, 1) : 1
  const dbStatus =
    dbLoad >= 0.95 ? 'overloaded'
    : dbLoad >= 0.65 ? 'stressed'
    : 'healthy'

  // Placeholder server states when not running
  const displayServers =
    servers.length > 0
      ? servers
      : Array.from({ length: numServers }, (_, i) => ({
          id: i,
          cpuUsage: 0,
          activeRequests: 0,
          queueLength: 0,
          status: 'healthy' as const,
        }))

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
      <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-5">
        System Diagram
      </h2>

      <div className="flex items-center gap-3 overflow-x-auto pb-2">
        {/* Users */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <div className="w-16 h-16 rounded-xl bg-slate-800 border border-slate-600 flex flex-col items-center justify-center gap-1">
            <span className="text-2xl leading-none">👥</span>
            <span className="text-xs text-slate-400 font-mono">{rps} rps</span>
          </div>
          <span className="text-xs text-slate-500">Users</span>
        </div>

        {/* Arrow to LB or Servers */}
        <FlowArrow active={isRunning} />

        {/* Load Balancer (conditional) */}
        {loadBalancerEnabled && (
          <>
            <div className="flex flex-col items-center gap-1.5 shrink-0">
              <div className="w-16 h-16 rounded-xl bg-blue-950/50 border border-blue-600/60 flex flex-col items-center justify-center gap-1">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-blue-400">
                  <circle cx="12" cy="5" r="2" fill="currentColor" />
                  <circle cx="5"  cy="19" r="2" fill="currentColor" />
                  <circle cx="19" cy="19" r="2" fill="currentColor" />
                  <line x1="12" y1="7" x2="5"  y2="17" stroke="currentColor" strokeWidth="1.5" />
                  <line x1="12" y1="7" x2="19" y2="17" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <span className="text-xs text-blue-400 font-mono">LB</span>
              </div>
              <span className="text-xs text-slate-500">Balancer</span>
            </div>
            <FlowArrow active={isRunning} />
          </>
        )}

        {/* Servers */}
        <div className="flex flex-col items-start gap-1.5 shrink-0">
          <div
            className="grid gap-2"
            style={{
              gridTemplateColumns: `repeat(${Math.min(numServers, 4)}, minmax(96px, 1fr))`,
            }}
          >
            {displayServers.map((srv, i) => (
              <ServerNode key={srv.id} server={srv} index={i} />
            ))}
          </div>
          <span className="text-xs text-slate-500 pl-1">
            {numServers} Server{numServers !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Arrow to DB */}
        <FlowArrow active={isRunning} />

        {/* Database */}
        <div className="flex flex-col items-center gap-1.5 shrink-0">
          <div
            className={`
              w-20 h-20 rounded-xl flex flex-col items-center justify-center gap-1 transition-colors duration-500
              ${dbStatus === 'healthy'    ? 'bg-emerald-950/40 border border-emerald-600/60' : ''}
              ${dbStatus === 'stressed'   ? 'bg-amber-950/40  border border-amber-500/60'   : ''}
              ${dbStatus === 'overloaded' ? 'bg-red-950/40    border border-red-500/60 animate-db-pulse' : ''}
            `}
          >
            <DatabaseIcon
              className={
                dbStatus === 'healthy'    ? 'text-emerald-400' :
                dbStatus === 'stressed'   ? 'text-amber-400' :
                'text-red-400'
              }
            />
            <span
              className={`text-xs font-mono ${
                dbStatus === 'healthy' ? 'text-emerald-400' :
                dbStatus === 'stressed' ? 'text-amber-400' :
                'text-red-400'
              }`}
            >
              {dbCapacity}/s
            </span>
            {dbQueueLength > 0 && (
              <span className="text-xs text-red-400 font-mono">Q:{dbQueueLength}</span>
            )}
          </div>
          <span className="text-xs text-slate-500">Database</span>
        </div>
      </div>

      {/* DB bottleneck warning */}
      {dbStatus !== 'healthy' && isRunning && (
        <div
          className={`mt-4 rounded-lg px-4 py-2 text-xs font-medium border ${
            dbStatus === 'overloaded'
              ? 'bg-red-950/40 border-red-500/50 text-red-300'
              : 'bg-amber-950/40 border-amber-500/50 text-amber-300'
          }`}
        >
          {dbStatus === 'overloaded'
            ? '⚠ Database bottleneck — DB queue building, global latency spiking. Even scaling servers won\'t help!'
            : '⚡ Database under pressure — approaching capacity limit.'}
        </div>
      )}

      {/* No-LB warning */}
      {!loadBalancerEnabled && numServers > 1 && (
        <div className="mt-3 rounded-lg px-4 py-2 text-xs font-medium border bg-amber-950/30 border-amber-600/40 text-amber-300">
          ⚡ No load balancer — all traffic hits Server 1. Other servers are idle.
        </div>
      )}
    </div>
  )
}

function FlowArrow({ active }: { active: boolean }) {
  return (
    <div className="relative flex items-center shrink-0 w-10">
      <div
        className={`w-full h-0.5 transition-colors duration-300 ${
          active ? 'bg-blue-500 animate-flow' : 'bg-slate-600'
        }`}
      />
      <svg
        className={`absolute right-0 w-3 h-3 transition-colors duration-300 ${
          active ? 'text-blue-500' : 'text-slate-600'
        }`}
        viewBox="0 0 12 12"
        fill="currentColor"
      >
        <path d="M0 4h8L6 0l6 6-6 6 2-4H0z" />
      </svg>
    </div>
  )
}

function DatabaseIcon({ className }: { className?: string }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" className={className}>
      <ellipse cx="12" cy="5"  rx="9" ry="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 5v6c0 1.657 4.03 3 9 3s9-1.343 9-3V5"  stroke="currentColor" strokeWidth="1.5" />
      <path d="M3 11v6c0 1.657 4.03 3 9 3s9-1.343 9-3v-6" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}
