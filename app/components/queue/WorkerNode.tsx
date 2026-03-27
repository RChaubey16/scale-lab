'use client'

import { WorkerState } from '../../lib/queueSimulationEngine'

interface WorkerNodeProps {
  worker: WorkerState
  workerSpeed: number
}

export function WorkerNode({ worker, workerSpeed }: WorkerNodeProps) {
  const { status, progress, jobsCompleted, failCount, id } = worker

  const isIdle = status === 'idle'
  const isBusy = status === 'busy'
  const isFailed = status === 'failed'

  const borderColor = isFailed
    ? 'border-red-600/60'
    : isBusy
    ? 'border-blue-600/50'
    : 'border-[#1a2a42]'

  const glowClass = isFailed
    ? 'glow-red'
    : isBusy && progress > 60
    ? 'glow-amber'
    : ''

  const statusColor = isFailed
    ? 'text-red-400 bg-red-950/50 border-red-700/50'
    : isBusy
    ? 'text-blue-300 bg-blue-950/50 border-blue-700/40'
    : 'text-slate-500 bg-slate-900/50 border-slate-700/30'

  const statusLabel = isFailed ? 'FAILED' : isBusy ? 'BUSY' : 'IDLE'

  // Progress bar color transitions with fill level
  const progressColor = isFailed
    ? 'bg-red-500'
    : progress > 75
    ? 'bg-amber-400'
    : 'bg-blue-500'

  return (
    <div
      className={`rounded-lg border ${borderColor} ${glowClass} bg-[#0a1628] p-2.5 transition-colors duration-200`}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        {/* Worker ID */}
        <div className="flex items-center gap-1.5">
          <div className={`w-5 h-5 rounded flex items-center justify-center text-[9px] font-mono font-bold shrink-0 ${
            isFailed ? 'bg-red-900/60 text-red-400' :
            isBusy  ? 'bg-blue-900/60 text-blue-400' :
                      'bg-slate-800 text-slate-500'
          }`}>
            {id + 1}
          </div>
          <span className="text-[10px] font-mono text-slate-500">W{id + 1}</span>
        </div>

        {/* Status badge */}
        <span className={`text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded border ${statusColor}`}>
          {statusLabel}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-slate-800/80 rounded-full overflow-hidden mb-1.5">
        <div
          className={`h-full rounded-full transition-all duration-150 ${progressColor} ${isBusy ? 'worker-busy-pulse' : ''}`}
          style={{ width: `${isFailed ? 100 : isIdle ? 0 : progress}%` }}
        />
      </div>

      {/* Stats row */}
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-mono text-slate-600">
          ✓ {jobsCompleted}
        </span>
        {failCount > 0 && (
          <span className="text-[9px] font-mono text-red-600/80">
            ✗ {failCount}
          </span>
        )}
        <span className="text-[9px] font-mono text-slate-600">
          {workerSpeed}x
        </span>
      </div>
    </div>
  )
}
