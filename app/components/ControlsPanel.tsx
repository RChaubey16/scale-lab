'use client'

import { useSimulationStore, PRESETS } from '../store/useSimulationStore'

export function ControlsPanel() {
  const {
    config, isRunning,
    setConfig, start, stop, reset,
    addServer, removeServer, applyPreset,
  } = useSimulationStore()

  const { rps, numServers, verticalScale, loadBalancerEnabled, dbCapacity } = config

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 flex flex-col gap-6">
      <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Controls</h2>

      {/* Preset buttons */}
      <section>
        <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider">Scenarios</p>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(PRESETS).map(([key, preset]) => (
            <button
              key={key}
              onClick={() => applyPreset(key)}
              className="text-left px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:border-blue-500/60 hover:bg-slate-700 transition-all duration-150 group"
            >
              <p className="text-xs font-semibold text-slate-200 group-hover:text-blue-300 transition-colors">
                {preset.label}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 leading-tight">{preset.description}</p>
            </button>
          ))}
        </div>
      </section>

      <div className="border-t border-slate-700/60" />

      {/* Traffic */}
      <section>
        <p className="text-xs text-slate-500 mb-3 uppercase tracking-wider">Traffic</p>
        <SliderField
          label="Requests / sec"
          value={rps}
          min={1}
          max={500}
          step={1}
          unit="rps"
          onChange={(v) => setConfig({ rps: v })}
          danger={rps > 300}
        />
      </section>

      <div className="border-t border-slate-700/60" />

      {/* Infrastructure */}
      <section>
        <p className="text-xs text-slate-500 mb-3 uppercase tracking-wider">Infrastructure</p>

        {/* Server count */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-300">Servers</span>
            <div className="flex items-center gap-2">
              <button
                onClick={removeServer}
                disabled={numServers <= 1}
                className="w-7 h-7 rounded-md bg-slate-700 hover:bg-slate-600 disabled:opacity-30 disabled:cursor-not-allowed text-slate-200 font-bold flex items-center justify-center transition-colors"
              >
                −
              </button>
              <span className="w-6 text-center text-sm font-mono text-slate-100">{numServers}</span>
              <button
                onClick={addServer}
                disabled={numServers >= 8}
                className="w-7 h-7 rounded-md bg-slate-700 hover:bg-slate-600 disabled:opacity-30 disabled:cursor-not-allowed text-slate-200 font-bold flex items-center justify-center transition-colors"
              >
                +
              </button>
            </div>
          </div>
          <SliderField
            label=""
            value={numServers}
            min={1}
            max={8}
            step={1}
            unit=""
            onChange={(v) => setConfig({ numServers: v })}
            hideLabel
          />
        </div>

        {/* Vertical scale */}
        <SliderField
          label="Server Power"
          value={verticalScale}
          min={1}
          max={5}
          step={1}
          unit={`× (${verticalScale * 50} rps cap)`}
          onChange={(v) => setConfig({ verticalScale: v })}
        />

        {/* DB capacity */}
        <div className="mt-4">
          <SliderField
            label="DB Capacity"
            value={dbCapacity}
            min={50}
            max={1000}
            step={50}
            unit="rps"
            onChange={(v) => setConfig({ dbCapacity: v })}
            danger={rps > dbCapacity}
          />
        </div>

        {/* Load balancer toggle */}
        <div className="mt-4 flex items-center justify-between">
          <div>
            <span className="text-sm text-slate-300">Load Balancer</span>
            <p className="text-xs text-slate-500 mt-0.5">Distributes traffic across servers</p>
          </div>
          <button
            onClick={() => setConfig({ loadBalancerEnabled: !loadBalancerEnabled })}
            className={`relative inline-flex w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${
              loadBalancerEnabled ? 'bg-blue-600' : 'bg-slate-600'
            }`}
            role="switch"
            aria-checked={loadBalancerEnabled}
          >
            <span
              className={`inline-block w-5 h-5 rounded-full bg-white shadow transform transition-transform duration-200 mt-0.5 ${
                loadBalancerEnabled ? 'translate-x-5.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </section>

      <div className="border-t border-slate-700/60" />

      {/* Cost preview */}
      <div className="rounded-lg bg-slate-800/60 border border-slate-700/60 px-4 py-3">
        <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Estimated Cost</p>
        <p className="text-lg font-mono font-semibold text-slate-100">
          ${(numServers * 0.10 + numServers * (verticalScale - 1) * 0.08).toFixed(2)}
          <span className="text-sm text-slate-400 font-normal"> /s</span>
        </p>
      </div>

      <div className="border-t border-slate-700/60" />

      {/* Action buttons */}
      <div className="flex gap-3">
        {!isRunning ? (
          <button
            onClick={start}
            className="flex-1 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-semibold text-sm transition-colors"
          >
            ▶ Start
          </button>
        ) : (
          <button
            onClick={stop}
            className="flex-1 py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white font-semibold text-sm transition-colors"
          >
            ⏸ Pause
          </button>
        )}
        <button
          onClick={reset}
          className="py-2.5 px-4 rounded-lg bg-slate-700 hover:bg-slate-600 active:bg-slate-800 text-slate-200 font-semibold text-sm transition-colors"
        >
          ↺ Reset
        </button>
      </div>
    </div>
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
  hideLabel?: boolean
}

function SliderField({ label, value, min, max, step, unit, onChange, danger, hideLabel }: SliderFieldProps) {
  const pct = ((value - min) / (max - min)) * 100

  if (hideLabel) {
    return (
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-slate-700 accent-blue-500"
        style={{
          background: `linear-gradient(to right, ${danger ? '#ef4444' : '#3b82f6'} ${pct}%, #334155 ${pct}%)`,
        }}
      />
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm text-slate-300">{label}</span>
        <span className={`text-sm font-mono font-medium ${danger ? 'text-red-400' : 'text-slate-100'}`}>
          {value} <span className="text-slate-400 text-xs">{unit}</span>
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, ${danger ? '#ef4444' : '#3b82f6'} ${pct}%, #334155 ${pct}%)`,
        }}
      />
    </div>
  )
}
