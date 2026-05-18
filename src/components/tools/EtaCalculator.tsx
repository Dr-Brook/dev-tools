import { useState, useEffect, useCallback, useRef } from 'react'
import InputPanel from '../shared/InputPanel'

export default function EtaCalculator() {
  const [startTime, setStartTime] = useState('')
  const [progress, setProgress] = useState('')
  const [totalItems, setTotalItems] = useState('')
  const [eta, setEta] = useState<{ remaining: string; completionTime: string; itemsPerSec: string } | null>(null)
  const [error, setError] = useState('')
  const [liveElapsed, setLiveElapsed] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [])

  const calculate = useCallback(() => {
    const start = new Date(startTime).getTime()
    const pct = parseFloat(progress)
    const total = parseInt(totalItems)

    if (!startTime || isNaN(start)) { setError('Enter a valid start time'); return }
    if (isNaN(pct) || pct <= 0 || pct >= 100) { setError('Progress must be between 0 and 100 (exclusive)'); return }
    if (isNaN(total) || total <= 0) { setError('Enter a valid total item count'); return }

    setError('')
    const elapsed = Date.now() - start
    const totalEstimated = elapsed / (pct / 100)
    const remaining = totalEstimated - elapsed
    const itemsCompleted = Math.round(total * (pct / 100))
    const itemsPerSec = itemsCompleted / (elapsed / 1000)

    const completionDate = new Date(Date.now() + remaining)

    setEta({
      remaining: formatDuration(remaining),
      completionTime: completionDate.toLocaleString(),
      itemsPerSec: itemsPerSec.toFixed(2),
    })

    // Start live countdown
    if (intervalRef.current) clearInterval(intervalRef.current)
    const target = Date.now() + remaining
    intervalRef.current = setInterval(() => {
      setLiveElapsed(target - Date.now())
    }, 100)
  }, [startTime, progress, totalItems])

  function formatDuration(ms: number): string {
    if (ms < 0) return 'Overdue!'
    const seconds = Math.floor(ms / 1000)
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    if (h > 0) return `${h}h ${m}m ${s}s`
    if (m > 0) return `${m}m ${s}s`
    return `${s}s`
  }

  const pct = parseFloat(progress) || 0

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">ETA Calculator</h2>
        <p className="text-sm text-gray-400">Estimate completion time based on progress</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="text-sm font-medium text-gray-300 mb-1.5 block">Start Time</label>
          <input
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
        <InputPanel
          label="Progress (%)"
          value={progress}
          onChange={setProgress}
          placeholder="e.g. 45"
          rows={1}
        />
        <InputPanel
          label="Total Items"
          value={totalItems}
          onChange={setTotalItems}
          placeholder="e.g. 1000"
          rows={1}
        />
      </div>

      {/* Progress bar */}
      {pct > 0 && (
        <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
          <div
            className="bg-teal-400 h-full rounded-full transition-all duration-300"
            style={{ width: `${Math.min(pct, 100)}%` }}
          />
        </div>
      )}

      <button
        onClick={calculate}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
      >
        Calculate ETA
      </button>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {eta && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4 text-center">
            <div className="text-xs font-medium text-gray-400 uppercase mb-1">Remaining</div>
            <div className="text-2xl font-mono text-teal-400">{eta.remaining}</div>
          </div>
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4 text-center">
            <div className="text-xs font-medium text-gray-400 uppercase mb-1">Completion</div>
            <div className="text-lg font-mono text-teal-400">{eta.completionTime}</div>
          </div>
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4 text-center">
            <div className="text-xs font-medium text-gray-400 uppercase mb-1">Speed</div>
            <div className="text-2xl font-mono text-teal-400">{eta.itemsPerSec} <span className="text-sm text-gray-400">items/s</span></div>
          </div>
        </div>
      )}

      {eta && liveElapsed > 0 && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4 text-center">
          <div className="text-xs font-medium text-gray-400 uppercase mb-1">Live Countdown</div>
          <div className="text-3xl font-mono text-teal-400">{formatDuration(liveElapsed)}</div>
        </div>
      )}
    </div>
  )
}