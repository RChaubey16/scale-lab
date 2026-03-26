'use client'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { useSimulationStore } from '../store/useSimulationStore'

export function MetricsDashboard() {
  const { metricsHistory, isRunning } = useSimulationStore()

  const latest = metricsHistory[metricsHistory.length - 1]

  const latency     = latest?.latency     ?? 0
  const throughput  = latest?.throughput  ?? 0
  const errorRate   = latest?.errorRate   ?? 0
  const cost        = latest?.cost        ?? 0

  const latencyStatus  = latency > 500 ? 'bad' : latency > 200 ? 'warn' : 'good'
  const errorStatus    = errorRate > 10 ? 'bad' : errorRate > 2 ? 'warn' : 'good'
  const throughputGood = throughput >= (useSimulationStore.getState().config.rps * 0.95)

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 flex flex-col gap-5">
      <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">
        Metrics {isRunning && <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 ml-2 animate-pulse" />}
      </h2>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Latency"
          value={latency}
          unit="ms"
          status={latencyStatus}
          hint={latency > 500 ? 'Critical!' : latency > 200 ? 'Degraded' : 'Healthy'}
        />
        <StatCard
          label="Throughput"
          value={throughput}
          unit="rps"
          status={throughputGood ? 'good' : 'warn'}
          hint={throughputGood ? 'At capacity' : 'Dropping reqs'}
        />
        <StatCard
          label="Error Rate"
          value={errorRate}
          unit="%"
          status={errorStatus}
          hint={errorRate > 10 ? 'System failing' : errorRate > 2 ? 'Errors rising' : 'Normal'}
        />
        <StatCard
          label="Cost"
          value={cost}
          unit="$/s"
          status="neutral"
          hint={`~$${(cost * 3600).toFixed(0)}/hr`}
        />
      </div>

      {/* Charts */}
      {metricsHistory.length > 1 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartCard title="Response Time (ms)" color="#3b82f6" danger={latencyStatus === 'bad'}>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={metricsHistory} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="latencyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="tick" hide />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} width={40} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#94a3b8' }}
                  itemStyle={{ color: '#3b82f6' }}
                  formatter={(v) => [`${v ?? 0} ms`, 'Latency'] as [string, string]}
                  labelFormatter={() => ''}
                />
                <Area
                  type="monotone"
                  dataKey="latency"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#latencyGrad)"
                  dot={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Throughput (rps)" color="#22c55e">
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={metricsHistory} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="throughputGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="tick" hide />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} width={40} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#94a3b8' }}
                  itemStyle={{ color: '#22c55e' }}
                  formatter={(v) => [`${v ?? 0} rps`, 'Throughput'] as [string, string]}
                  labelFormatter={() => ''}
                />
                <Area
                  type="monotone"
                  dataKey="throughput"
                  stroke="#22c55e"
                  strokeWidth={2}
                  fill="url(#throughputGrad)"
                  dot={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Error Rate (%)" color="#ef4444" danger={errorRate > 5}>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={metricsHistory} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="tick" hide />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} width={40} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#94a3b8' }}
                  itemStyle={{ color: '#ef4444' }}
                  formatter={(v) => [`${v ?? 0}%`, 'Error Rate'] as [string, string]}
                  labelFormatter={() => ''}
                />
                <Line
                  type="monotone"
                  dataKey="errorRate"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Cost ($/s)" color="#a78bfa">
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={metricsHistory} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="tick" hide />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} width={40} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: '#94a3b8' }}
                  itemStyle={{ color: '#a78bfa' }}
                  formatter={(v) => [`$${v ?? 0}`, 'Cost/s'] as [string, string]}
                  labelFormatter={() => ''}
                />
                <Line
                  type="monotone"
                  dataKey="cost"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      ) : (
        <div className="flex items-center justify-center h-32 rounded-lg border border-dashed border-slate-700 text-slate-500 text-sm">
          {isRunning ? 'Collecting data…' : 'Hit Start to begin simulation'}
        </div>
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  unit,
  status,
  hint,
}: {
  label: string
  value: number
  unit: string
  status: 'good' | 'warn' | 'bad' | 'neutral'
  hint: string
}) {
  const valueColor =
    status === 'good'    ? 'text-emerald-400' :
    status === 'warn'    ? 'text-amber-400' :
    status === 'bad'     ? 'text-red-400' :
    'text-slate-200'

  const bgColor =
    status === 'bad'  ? 'bg-red-950/20 border-red-800/40' :
    status === 'warn' ? 'bg-amber-950/20 border-amber-800/40' :
    'bg-slate-800/60 border-slate-700/60'

  return (
    <div className={`rounded-lg border p-3 transition-colors duration-300 ${bgColor}`}>
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-xl font-mono font-bold ${valueColor}`}>
        {unit === '%' || unit === 'ms' ? value : value}
        <span className="text-sm font-normal text-slate-400 ml-1">{unit}</span>
      </p>
      <p className="text-xs text-slate-500 mt-1">{hint}</p>
    </div>
  )
}

function ChartCard({
  title,
  color,
  danger,
  children,
}: {
  title: string
  color: string
  danger?: boolean
  children: React.ReactNode
}) {
  return (
    <div
      className={`rounded-lg border p-3 transition-colors duration-300 ${
        danger ? 'bg-red-950/10 border-red-800/30' : 'bg-slate-800/40 border-slate-700/50'
      }`}
    >
      <p className="text-xs font-medium mb-2" style={{ color }}>
        {title}
      </p>
      {children}
    </div>
  )
}
