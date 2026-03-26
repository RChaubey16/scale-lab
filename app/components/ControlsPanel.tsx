'use client'

import { useSimulationStore, PRESETS } from '../store/useSimulationStore'

const PRESET_ACCENTS: Record<string, string> = {
  startup:     'border-l-emerald-500  bg-emerald-950/20',
  spike:       'border-l-amber-500    bg-amber-950/20',
  blackfriday: 'border-l-red-500      bg-red-950/20',
  optimized:   'border-l-blue-500     bg-blue-950/20',
}
const PRESET_ICONS: Record<string, string> = {
  startup: '🌱', spike: '⚡', blackfriday: '🔥', optimized: '🚀',
}

export function ControlsPanel() {
  const {
    config, isRunning,
    setConfig, start, stop, reset,
    addServer, removeServer, applyPreset,
  } = useSimulationStore()

  const { rps, numServers, verticalScale, loadBalancerEnabled, dbCapacity } = config

  return (
    <div className="bg-[#0d1526] border border-[#1a2a42] rounded-2xl flex flex-col overflow-hidden">

      {/* Panel header */}
      <div className="px-5 py-4 border-b border-[#1a2a42]">
        <div className="flex items-center gap-2">
          <div className="w-1 h-4 rounded-full bg-blue-500" />
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Controls</h2>
        </div>
      </div>

      <div className="flex flex-col gap-0 overflow-y-auto">

        {/* ── Scenarios ────────────────────────────────── */}
        <Section label="Scenarios">
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(PRESETS).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => applyPreset(key)}
                className={`
                  text-left px-3 py-2.5 rounded-xl border border-l-4 border-[#1e3356]
                  hover:border-slate-600 hover:brightness-110
                  transition-all duration-150 group
                  ${PRESET_ACCENTS[key]}
                `}
              >
                <p className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <span>{PRESET_ICONS[key]}</span>
                  {preset.label}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">{preset.description}</p>
              </button>
            ))}
          </div>
        </Section>

        <Divider />

        {/* ── Traffic ──────────────────────────────────── */}
        <Section label="Traffic">
          <SliderField
            label="Requests / sec"
            value={rps}
            min={1} max={500} step={1}
            unit="rps"
            onChange={(v) => setConfig({ rps: v })}
            danger={rps > 300}
          />
        </Section>

        <Divider />

        {/* ── Infrastructure ───────────────────────────── */}
        <Section label="Infrastructure">

          {/* Server count stepper */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-2.5">
              <div>
                <p className="text-sm text-slate-300">Servers</p>
                <p className="text-[10px] text-slate-600 mt-0.5">
                  {numServers * 50 * verticalScale} rps total capacity
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <StepButton onClick={removeServer} disabled={numServers <= 1}>−</StepButton>
                <span className="w-8 text-center text-base font-mono font-bold text-slate-100 tabular-nums">
                  {numServers}
                </span>
                <StepButton onClick={addServer} disabled={numServers >= 8}>+</StepButton>
              </div>
            </div>
            {/* Mini server icons */}
            <div className="flex gap-1 flex-wrap">
              {Array.from({ length: 8 }, (_, i) => (
                <div
                  key={i}
                  className={`w-5 h-5 rounded-md flex items-center justify-center transition-all duration-200 ${
                    i < numServers
                      ? 'bg-blue-600/70 border border-blue-500/60'
                      : 'bg-slate-800 border border-slate-700/50'
                  }`}
                >
                  <ServerMiniIcon active={i < numServers} />
                </div>
              ))}
            </div>
          </div>

          {/* Server power */}
          <div className="mb-5">
            <SliderField
              label="Server Power"
              value={verticalScale}
              min={1} max={5} step={1}
              unit={`× — ${verticalScale * 50} rps/server`}
              onChange={(v) => setConfig({ verticalScale: v })}
            />
            <div className="flex justify-between mt-1.5 px-0.5">
              {[1,2,3,4,5].map(v => (
                <span key={v} className={`text-[9px] font-mono ${v === verticalScale ? 'text-blue-400 font-bold' : 'text-slate-700'}`}>
                  {v}×
                </span>
              ))}
            </div>
          </div>

          {/* DB Capacity */}
          <div className="mb-5">
            <SliderField
              label="DB Capacity"
              value={dbCapacity}
              min={50} max={1000} step={50}
              unit="rps"
              onChange={(v) => setConfig({ dbCapacity: v })}
              danger={rps > dbCapacity}
              warnNote={rps > dbCapacity ? `⚠ DB overloaded by ${rps - dbCapacity} rps` : undefined}
            />
          </div>

          {/* Load balancer toggle */}
          <div className="flex items-center justify-between rounded-xl bg-slate-800/50 border border-slate-700/40 px-3.5 py-3">
            <div>
              <p className="text-sm text-slate-300">Load Balancer</p>
              <p className="text-[10px] text-slate-600 mt-0.5">Distributes traffic across servers</p>
            </div>
            <button
              onClick={() => setConfig({ loadBalancerEnabled: !loadBalancerEnabled })}
              className={`relative inline-flex w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none shrink-0 ${
                loadBalancerEnabled ? 'bg-blue-600' : 'bg-slate-700'
              }`}
              role="switch"
              aria-checked={loadBalancerEnabled}
            >
              <span
                className={`inline-block w-5 h-5 rounded-full bg-white shadow transform transition-transform duration-200 mt-0.5 ${
                  loadBalancerEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </Section>

        <Divider />

        {/* ── Cost ─────────────────────────────────────── */}
        <div className="px-5 py-4">
          <div className="rounded-xl bg-slate-900/60 border border-slate-800 px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-slate-600 uppercase tracking-widest mb-0.5">Est. Cost</p>
              <p className="text-xl font-mono font-bold text-slate-100 tabular-nums">
                ${(numServers * 0.10 + numServers * (verticalScale - 1) * 0.08).toFixed(2)}
                <span className="text-xs text-slate-500 font-normal ml-1">/s</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-600 uppercase tracking-widest mb-0.5">Per Hour</p>
              <p className="text-sm font-mono font-semibold text-slate-400">
                ${((numServers * 0.10 + numServers * (verticalScale - 1) * 0.08) * 3600).toFixed(0)}
              </p>
            </div>
          </div>
        </div>

        <Divider />

        {/* ── Actions ──────────────────────────────────── */}
        <div className="px-5 py-4 flex gap-2.5">
          {!isRunning ? (
            <button
              onClick={start}
              className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2"
            >
              <PlayIcon />
              Start Simulation
            </button>
          ) : (
            <button
              onClick={stop}
              className="flex-1 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 active:scale-95 text-white font-bold text-sm transition-all shadow-lg shadow-amber-950/50 flex items-center justify-center gap-2"
            >
              <PauseIcon />
              Pause
            </button>
          )}
          <button
            onClick={reset}
            className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 font-semibold text-sm transition-all border border-slate-700/60"
            title="Reset to defaults"
          >
            <ResetIcon />
          </button>
        </div>

      </div>
    </div>
  )
}

/* ── Sub-components ─────────────────────────────────────────── */

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-5 py-4 flex flex-col gap-4">
      <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest">{label}</p>
      {children}
    </div>
  )
}

function Divider() {
  return <div className="border-t border-[#1a2a42] mx-5" />
}

function StepButton({
  onClick, disabled, children,
}: {
  onClick: () => void; disabled: boolean; children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-25 disabled:cursor-not-allowed text-slate-200 text-lg font-bold flex items-center justify-center transition-colors border border-slate-700/50 active:scale-90"
    >
      {children}
    </button>
  )
}

interface SliderFieldProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit: string
  onChange: (v: number) => void
  danger?: boolean
  warnNote?: string
}

function SliderField({ label, value, min, max, step, unit, onChange, danger, warnNote }: SliderFieldProps) {
  const pct = ((value - min) / (max - min)) * 100
  const trackColor = danger ? '#ef4444' : '#3b82f6'

  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-sm text-slate-300">{label}</span>
        <span className={`text-sm font-mono font-semibold tabular-nums ${danger ? 'text-red-400' : 'text-slate-100'}`}>
          {value}{' '}
          <span className="text-xs text-slate-500 font-normal">{unit}</span>
        </span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, ${trackColor} ${pct}%, #1e3356 ${pct}%)`,
        }}
      />
      {warnNote && (
        <p className="text-[10px] text-red-400 mt-1">{warnNote}</p>
      )}
    </div>
  )
}

function ServerMiniIcon({ active }: { active: boolean }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <rect x="0.5" y="0.5" width="9" height="4" rx="1" stroke={active ? '#60a5fa' : '#334155'} strokeWidth="0.8" />
      <rect x="0.5" y="5.5" width="9" height="4" rx="1" stroke={active ? '#60a5fa' : '#334155'} strokeWidth="0.8" />
      <circle cx="8" cy="2.5" r="0.7" fill={active ? '#60a5fa' : '#334155'} />
      <circle cx="8" cy="7.5" r="0.7" fill={active ? '#60a5fa' : '#334155'} />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
      <path d="M2 1.5l10 5.5-10 5.5V1.5z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
      <rect x="2" y="1" width="3.5" height="12" rx="1" />
      <rect x="8.5" y="1" width="3.5" height="12" rx="1" />
    </svg>
  )
}

function ResetIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M2 8a6 6 0 1 0 1.5-3.9" />
      <polyline points="2 2 2 6 6 6" />
    </svg>
  )
}
