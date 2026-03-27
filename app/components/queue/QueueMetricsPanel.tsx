'use client'

import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { useQueueSimulationStore } from '../../store/useQueueSimulationStore'

// ── Shared tooltip style ──────────────────────────────────────────────────────
const tooltipStyle = {
  backgroundColor: '#0d1a2e',
  border: '1px solid #1a2a42',
  borderRadius: 8,
  fontSize: 11,
  fontFamily: 'var(--font-geist-mono)',
  color: '#94a3b8',
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  unit,
  sublabel,
  color,
}: {
  label: string
  value: string | number
  unit?: string
  sublabel?: string
  color: 'violet' | 'blue' | 'emerald' | 'amber' | 'red' | 'slate'
}) {
  const colorMap = {
    violet: 'text-violet-300 border-violet-700/40 bg-violet-950/20',
    blue: 'text-blue-300 border-blue-700/40 bg-blue-950/20',
    emerald: 'text-emerald-300 border-emerald-700/40 bg-emerald-950/20',
    amber: 'text-amber-300 border-amber-700/40 bg-amber-950/20',
    red: 'text-red-300 border-red-700/40 bg-red-950/20',
    slate: 'text-slate-300 border-slate-700/40 bg-slate-900/30',
  }

  return (
    <div className={`rounded-lg border p-3 ${colorMap[color]}`}>
      <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-1">{label}</div>
      <div className="flex items-baseline gap-1">
        <span className="text-lg font-mono font-bold">{value}</span>
        {unit && <span className="text-[10px] font-mono text-slate-500">{unit}</span>}
      </div>
      {sublabel && <div className="text-[10px] text-slate-600 mt-0.5">{sublabel}</div>}
    </div>
  )
}

// ── Chart wrapper ─────────────────────────────────────────────────────────────
function ChartCard({ title, children, hint }: { title: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-xl border border-[#1a2a42] bg-[#0a1628]/80 overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[#1a2a42] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-1 h-1 rounded-full bg-violet-500/60" />
          <span className="text-[11px] font-semibold text-slate-300">{title}</span>
        </div>
        {hint && <span className="text-[9px] font-mono text-slate-600">{hint}</span>}
      </div>
      <div className="p-3">{children}</div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="h-28 flex items-center justify-center text-slate-600 text-xs font-mono">
      Run the simulation to see data
    </div>
  )
}

// ── Main panel ────────────────────────────────────────────────────────────────
export function QueueMetricsPanel() {
  const { metricsHistory, config, totalProcessed, totalDropped } = useQueueSimulationStore()

  const latest = metricsHistory[metricsHistory.length - 1]
  const hasData = metricsHistory.length > 1

  // ── Stat values ──────────────────────────────────────────────────────────────
  const latency = latest?.latency ?? 0
  const throughput = latest?.throughput ?? 0
  const queueLength = latest?.queueLength ?? 0
  const utilization = latest?.workerUtilization ?? 0

  const latencyColor: 'emerald' | 'amber' | 'red' | 'slate' =
    latency === 0 ? 'slate' :
    latency < 200 ? 'emerald' :
    latency < 600 ? 'amber' : 'red'

  const utilizationColor: 'slate' | 'emerald' | 'amber' | 'red' =
    utilization === 0 ? 'slate' :
    utilization < 70 ? 'emerald' :
    utilization < 95 ? 'amber' : 'red'

  return (
    <div className="space-y-4">

      {/* ── Stat cards ──────────────────────────────────────────────────────── */}
      <div className="rounded-xl border border-[#1a2a42] bg-[#0a1628]/80 overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1a2a42] flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
          <span className="text-xs font-semibold text-slate-300 tracking-wide">Live Metrics</span>
        </div>
        <div className="p-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <StatCard
            label="Latency"
            value={latency}
            unit="ms"
            sublabel={config.mode === 'async' ? 'API response' : 'avg wait'}
            color={latencyColor}
          />
          <StatCard
            label="Throughput"
            value={throughput}
            unit="jobs/s"
            sublabel="processed"
            color="violet"
          />
          <StatCard
            label="Queue"
            value={queueLength}
            unit="msgs"
            sublabel={config.mode === 'async' ? `/ ${config.maxQueueSize} cap` : 'waiting'}
            color={queueLength > config.maxQueueSize * 0.8 ? 'red' : queueLength > 0 ? 'amber' : 'slate'}
          />
          <StatCard
            label="Workers"
            value={`${utilization}%`}
            sublabel="utilization"
            color={utilizationColor}
          />
        </div>

        {/* Totals row */}
        <div className="border-t border-[#1a2a42] px-4 py-2 grid grid-cols-3 gap-3">
          {[
            { label: 'Total Processed', value: totalProcessed.toLocaleString(), color: 'text-emerald-400' },
            { label: 'Total Dropped', value: totalDropped.toLocaleString(), color: totalDropped > 0 ? 'text-red-400' : 'text-slate-500' },
            { label: 'Failed Jobs', value: (latest?.failedJobs ?? 0).toString(), color: (latest?.failedJobs ?? 0) > 0 ? 'text-amber-400' : 'text-slate-500' },
          ].map(({ label, value, color }) => (
            <div key={label} className="text-center">
              <div className="text-[9px] font-mono text-slate-600">{label}</div>
              <div className={`text-xs font-mono font-bold mt-0.5 ${color}`}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── KEY CHART: Sync vs Async Latency comparison ──────────────────────── */}
      <ChartCard
        title="Sync vs Async Latency"
        hint="The core lesson"
      >
        {!hasData ? <EmptyState /> : (
          <>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metricsHistory} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <XAxis dataKey="tick" hide />
                  <YAxis
                    tick={{ fontSize: 9, fill: '#475569', fontFamily: 'var(--font-geist-mono)' }}
                    tickFormatter={(v) => `${v}ms`}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v, name) => [`${v ?? 0}ms`, name] as [string, string]}
                    labelFormatter={() => ''}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 10, fontFamily: 'var(--font-geist-mono)', paddingTop: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="syncLatency"
                    name="Sync latency"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="asyncLatency"
                    name="Async latency"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[10px] text-slate-600 mt-2 leading-relaxed">
              <span className="text-amber-400 font-semibold">Sync latency</span> climbs under load — requests wait directly for workers.{' '}
              <span className="text-violet-400 font-semibold">Async latency</span> stays flat — the API just enqueues and returns immediately.
            </p>
          </>
        )}
      </ChartCard>

      {/* ── Charts grid ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        {/* Queue Length */}
        <ChartCard title="Queue Length" hint="messages buffered">
          {!hasData ? <EmptyState /> : (
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metricsHistory} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="qFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="tick" hide />
                  <YAxis tick={{ fontSize: 9, fill: '#475569', fontFamily: 'var(--font-geist-mono)' }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [v ?? 0, 'queue'] as [number, string]} labelFormatter={() => ''} />
                  <Area type="monotone" dataKey="queueLength" name="queue" stroke="#8b5cf6" fill="url(#qFill)" strokeWidth={1.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        {/* Throughput */}
        <ChartCard title="Throughput" hint="jobs/s completed">
          {!hasData ? <EmptyState /> : (
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metricsHistory} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="tpFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="tick" hide />
                  <YAxis tick={{ fontSize: 9, fill: '#475569', fontFamily: 'var(--font-geist-mono)' }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v ?? 0}/s`, 'throughput'] as [string, string]} labelFormatter={() => ''} />
                  <Area type="monotone" dataKey="throughput" name="throughput" stroke="#22c55e" fill="url(#tpFill)" strokeWidth={1.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        {/* Worker Utilization */}
        <ChartCard title="Worker Utilization" hint="% busy">
          {!hasData ? <EmptyState /> : (
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metricsHistory} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="wuFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="tick" hide />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: '#475569', fontFamily: 'var(--font-geist-mono)' }} tickFormatter={(v) => `${v}%`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v ?? 0}%`, 'utilization'] as [string, string]} labelFormatter={() => ''} />
                  <Area type="monotone" dataKey="workerUtilization" name="utilization" stroke="#3b82f6" fill="url(#wuFill)" strokeWidth={1.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        {/* Dropped Requests */}
        <ChartCard title="Dropped Requests" hint="per tick">
          {!hasData ? <EmptyState /> : (
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metricsHistory} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="drFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="tick" hide />
                  <YAxis tick={{ fontSize: 9, fill: '#475569', fontFamily: 'var(--font-geist-mono)' }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [v ?? 0, 'dropped'] as [number, string]} labelFormatter={() => ''} />
                  <Area type="monotone" dataKey="droppedRequests" name="dropped" stroke="#ef4444" fill="url(#drFill)" strokeWidth={1.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

      </div>
    </div>
  )
}
