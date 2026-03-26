'use client'

import {
  ResponsiveContainer, AreaChart, Area,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts'
import { useSimulationStore } from '../store/useSimulationStore'

export function MetricsDashboard() {
  const { metricsHistory, isRunning, config } = useSimulationStore()

  const latest    = metricsHistory[metricsHistory.length - 1]
  const latency   = latest?.latency    ?? 0
  const throughput= latest?.throughput ?? 0
  const errorRate = latest?.errorRate  ?? 0
  const cost      = latest?.cost       ?? 0

  const latencyStatus  = latency > 500 ? 'bad' : latency > 200 ? 'warn' : 'good'
  const errorStatus    = errorRate > 10 ? 'bad' : errorRate > 2 ? 'warn' : 'good'
  const throughputGood = throughput >= config.rps * 0.95

  return (
    <div className="bg-[#0d1526] border border-[#1a2a42] rounded-2xl p-6 flex flex-col gap-5">

      {/* Section header */}
      <div className="flex items-center gap-2">
        <div className="w-1 h-4 rounded-full bg-violet-500" />
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
          Live Metrics
        </h2>
        {isRunning && (
          <span className="ml-auto flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {metricsHistory.length} ticks
          </span>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Latency"
          value={latency}
          unit="ms"
          status={latencyStatus}
          sub={latency > 500 ? 'Critical' : latency > 200 ? 'Degraded' : 'Healthy'}
          color="#3b82f6"
        />
        <StatCard
          label="Throughput"
          value={throughput}
          unit="rps"
          status={throughputGood ? 'good' : 'warn'}
          sub={throughputGood ? 'Keeping up' : 'Dropping requests'}
          color="#22c55e"
        />
        <StatCard
          label="Error Rate"
          value={errorRate}
          unit="%"
          status={errorStatus}
          sub={errorRate > 10 ? 'System failing' : errorRate > 2 ? 'Errors rising' : 'Normal'}
          color="#ef4444"
        />
        <StatCard
          label="Cost"
          value={cost}
          unit="$/s"
          status="neutral"
          sub={`~$${(cost * 3600).toFixed(0)}/hr`}
          color="#a78bfa"
        />
      </div>

      {/* Charts */}
      {metricsHistory.length > 1 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartCard title="Response Time" unit="ms" color="#3b82f6" danger={latencyStatus === 'bad'}>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={metricsHistory} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="latencyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#0f1e36" vertical={false} />
                <XAxis dataKey="tick" hide />
                <YAxis tick={{ fill: '#475569', fontSize: 10 }} width={42} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: '#0f1e36', border: '1px solid #1e3356', borderRadius: 10, fontSize: 12, padding: '6px 10px' }}
                  labelStyle={{ display: 'none' }}
                  itemStyle={{ color: '#3b82f6' }}
                  formatter={(v) => [`${v ?? 0} ms`, 'Latency'] as [string, string]}
                />
                <Area type="monotone" dataKey="latency"
                  stroke="#3b82f6" strokeWidth={2}
                  fill="url(#latencyGrad)" dot={false} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Throughput" unit="rps" color="#22c55e">
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={metricsHistory} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="throughputGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#0f1e36" vertical={false} />
                <XAxis dataKey="tick" hide />
                <YAxis tick={{ fill: '#475569', fontSize: 10 }} width={42} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: '#0f1e36', border: '1px solid #1e3356', borderRadius: 10, fontSize: 12, padding: '6px 10px' }}
                  labelStyle={{ display: 'none' }}
                  itemStyle={{ color: '#22c55e' }}
                  formatter={(v) => [`${v ?? 0} rps`, 'Throughput'] as [string, string]}
                />
                <Area type="monotone" dataKey="throughput"
                  stroke="#22c55e" strokeWidth={2}
                  fill="url(#throughputGrad)" dot={false} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Error Rate" unit="%" color="#ef4444" danger={errorRate > 5}>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={metricsHistory} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0f1e36" vertical={false} />
                <XAxis dataKey="tick" hide />
                <YAxis tick={{ fill: '#475569', fontSize: 10 }} width={42} domain={[0, 100]} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: '#0f1e36', border: '1px solid #1e3356', borderRadius: 10, fontSize: 12, padding: '6px 10px' }}
                  labelStyle={{ display: 'none' }}
                  itemStyle={{ color: '#ef4444' }}
                  formatter={(v) => [`${v ?? 0}%`, 'Error Rate'] as [string, string]}
                />
                <Line type="monotone" dataKey="errorRate"
                  stroke="#ef4444" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Cost" unit="$/s" color="#a78bfa">
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={metricsHistory} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0f1e36" vertical={false} />
                <XAxis dataKey="tick" hide />
                <YAxis tick={{ fill: '#475569', fontSize: 10 }} width={42} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: '#0f1e36', border: '1px solid #1e3356', borderRadius: 10, fontSize: 12, padding: '6px 10px' }}
                  labelStyle={{ display: 'none' }}
                  itemStyle={{ color: '#a78bfa' }}
                  formatter={(v) => [`$${v ?? 0}`, 'Cost/s'] as [string, string]}
                />
                <Line type="monotone" dataKey="cost"
                  stroke="#a78bfa" strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-40 rounded-xl border border-dashed border-[#1e3356] gap-3">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#1e3a5f" strokeWidth="1.5">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          <p className="text-sm text-slate-600">
            {isRunning ? 'Collecting data…' : 'Press Start to begin the simulation'}
          </p>
        </div>
      )}
    </div>
  )
}

/* ── StatCard ────────────────────────────────────────────────── */
function StatCard({
  label, value, unit, status, sub, color,
}: {
  label: string; value: number; unit: string
  status: 'good' | 'warn' | 'bad' | 'neutral'
  sub: string; color: string
}) {
  const borderTop =
    status === 'bad'  ? 'border-t-red-500' :
    status === 'warn' ? 'border-t-amber-400' :
    status === 'good' ? 'border-t-emerald-500' :
    'border-t-slate-700'

  const bg =
    status === 'bad'  ? 'bg-red-950/20 border-red-900/40' :
    status === 'warn' ? 'bg-amber-950/20 border-amber-900/40' :
    'bg-slate-800/50 border-[#1e3356]'

  const valueColor =
    status === 'bad'  ? 'text-red-400' :
    status === 'warn' ? 'text-amber-400' :
    status === 'good' ? 'text-emerald-400' :
    'text-slate-200'

  return (
    <div className={`rounded-xl border border-t-2 p-4 transition-all duration-300 ${bg} ${borderTop}`}>
      <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">{label}</p>
      <p className={`text-2xl font-mono font-bold tabular-nums leading-none ${valueColor}`}>
        {value}
        <span className="text-xs text-slate-500 font-normal ml-1">{unit}</span>
      </p>
      <p className="text-[10px] text-slate-600 mt-2">{sub}</p>
    </div>
  )
}

/* ── ChartCard ───────────────────────────────────────────────── */
function ChartCard({
  title, unit, color, danger, children,
}: {
  title: string; unit: string; color: string; danger?: boolean; children: React.ReactNode
}) {
  return (
    <div
      className={`rounded-xl border p-4 transition-colors duration-300 ${
        danger
          ? 'bg-red-950/10 border-red-900/30'
          : 'bg-slate-900/50 border-[#1e3356]'
      }`}
    >
      <div className="flex items-center gap-1.5 mb-3">
        <span className="w-2 h-2 rounded-full" style={{ background: color }} />
        <p className="text-xs font-semibold text-slate-400">
          {title}
        </p>
        <span className="text-[10px] text-slate-600 ml-auto">{unit}</span>
      </div>
      {children}
    </div>
  )
}
