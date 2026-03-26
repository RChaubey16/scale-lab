'use client'

import { ControlsPanel } from './ControlsPanel'
import { SystemDiagram } from './SystemDiagram'
import { MetricsDashboard } from './MetricsDashboard'
import { AppHeader } from './AppHeader'

export function ScalingSimulator() {
  return (
    <div className="min-h-screen text-slate-100 font-sans flex flex-col">

      <AppHeader />

      {/* ── Main content ────────────────────────────────────── */}
      <main className="flex-1 flex flex-col lg:flex-row gap-4 p-4 max-w-screen-2xl mx-auto w-full">

        {/* Left sidebar */}
        <aside className="w-full lg:w-80 xl:w-88 shrink-0 lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-1rem)] lg:overflow-y-auto">
          <ControlsPanel />
        </aside>

        {/* Right panel */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          <SystemDiagram />
          <MetricsDashboard />
        </div>
      </main>
    </div>
  )
}
