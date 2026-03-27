'use client'

import { QueueHeader } from './QueueHeader'
import { QueueControlsPanel } from './QueueControlsPanel'
import { QueueDiagram } from './QueueDiagram'
import { QueueMetricsPanel } from './QueueMetricsPanel'

export function QueueSimulator() {
  return (
    <div className="min-h-screen text-slate-100 font-sans flex flex-col">

      <QueueHeader />

      <main className="flex-1 flex flex-col lg:flex-row gap-4 p-4 max-w-screen-2xl mx-auto w-full">

        {/* Left sidebar */}
        <aside className="w-full lg:w-80 xl:w-88 shrink-0 lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-1rem)] lg:overflow-y-auto">
          <QueueControlsPanel />
        </aside>

        {/* Right panel */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          <QueueDiagram />
          <QueueMetricsPanel />
        </div>

      </main>
    </div>
  )
}
