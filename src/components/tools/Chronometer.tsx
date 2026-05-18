import { useState, useRef, useCallback } from 'react'
import CopyButton from '../shared/CopyButton'

interface Lap {
  number: number
  time: number
  total: number
}

export default function Chronometer() {
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [laps, setLaps] = useState<Lap[]>([])
  const [lastLap, setLastLap] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startTimeRef = useRef(0)
  const offsetRef = useRef(0)

  const start = useCallback(() => {
    startTimeRef.current = Date.now() - offsetRef.current
    intervalRef.current = setInterval(() => {
      setElapsed(Date.now() - startTimeRef.current)
    }, 10)
    setRunning(true)
  }, [])

  const stop = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    offsetRef.current = elapsed
    setRunning(false)
  }, [elapsed])

  const reset = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    setRunning(false)
    setElapsed(0)
    setLaps([])
    setLastLap(0)
    offsetRef.current = 0
    startTimeRef.current = 0
  }, [])

  const lap = useCallback(() => {
    const lapTime = elapsed - lastLap
    setLaps(prev => [{ number: prev.length + 1, time: lapTime, total: elapsed }, ...prev])
    setLastLap(elapsed)
  }, [elapsed, lastLap])

  const formatTime = (ms: number): string => {
    const hours = Math.floor(ms / 3600000)
    const minutes = Math.floor((ms % 3600000) / 60000)
    const seconds = Math.floor((ms % 60000) / 1000)
    const milliseconds = Math.floor((ms % 1000) / 10)
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`
  }

  const exportLaps = () => {
    const lines = ['Lap,Lap Time,Total Time']
    laps.forEach(l => {
      lines.push(`${l.number},${formatTime(l.time)},${formatTime(l.total)}`)
    })
    return lines.join('\n')
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Chronometer</h2>
        <p className="text-sm text-gray-400">Stopwatch with lap times</p>
      </div>

      {/* Display */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-8 text-center">
        <div className="text-5xl sm:text-6xl font-mono text-teal-400 tracking-wider">
          {formatTime(elapsed)}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3 justify-center">
        {!running ? (
          <button
            onClick={start}
            className="rounded-lg bg-teal-400 px-6 py-2.5 text-sm font-medium text-gray-950 hover:bg-teal-300"
          >
            {elapsed > 0 ? 'Resume' : 'Start'}
          </button>
        ) : (
          <button
            onClick={stop}
            className="rounded-lg bg-red-500/80 px-6 py-2.5 text-sm font-medium text-white hover:bg-red-500"
          >
            Stop
          </button>
        )}
        {running && (
          <button
            onClick={lap}
            className="rounded-lg bg-gray-800 px-6 py-2.5 text-sm font-medium text-gray-200 hover:bg-gray-700"
          >
            Lap
          </button>
        )}
        <button
          onClick={reset}
          className="rounded-lg bg-gray-800 px-6 py-2.5 text-sm font-medium text-gray-200 hover:bg-gray-700"
        >
          Reset
        </button>
      </div>

      {/* Laps */}
      {laps.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-300">Lap Times</span>
            <CopyButton text={exportLaps()} />
          </div>
          <div className="rounded-lg border border-gray-700 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-800 border-b border-gray-700">
                  <th className="px-3 py-2 text-left text-gray-400">#</th>
                  <th className="px-3 py-2 text-right text-gray-400">Lap Time</th>
                  <th className="px-3 py-2 text-right text-gray-400">Total</th>
                </tr>
              </thead>
              <tbody>
                {laps.map((l) => {
                  const bestLap = Math.min(...laps.map(x => x.time))
                  const worstLap = Math.max(...laps.map(x => x.time))
                  return (
                    <tr key={l.number} className="border-b border-gray-800 last:border-0">
                      <td className="px-3 py-1.5 text-gray-300">{l.number}</td>
                      <td className={`px-3 py-1.5 text-right font-mono ${
                        laps.length > 2 && l.time === bestLap ? 'text-green-400' :
                        laps.length > 2 && l.time === worstLap ? 'text-red-400' :
                        'text-gray-200'
                      }`}>
                        {formatTime(l.time)}
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono text-gray-400">{formatTime(l.total)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}