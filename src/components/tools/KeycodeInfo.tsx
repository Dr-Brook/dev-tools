import { useState } from 'react'
import CopyButton from '../shared/CopyButton'

interface KeyInfo {
  key: string
  code: string
  keyCode: number
  location: number
  altKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  metaKey: boolean
  repeat: boolean
}

const LOCATION_LABELS: Record<number, string> = {
  0: 'Standard',
  1: 'Left',
  2: 'Right',
  3: 'Numpad',
}

export default function KeycodeInfo() {
  const [lastKey, setLastKey] = useState<KeyInfo | null>(null)
  const [history, setHistory] = useState<KeyInfo[]>([])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.preventDefault()
    const info: KeyInfo = {
      key: e.key,
      code: e.code,
      keyCode: e.keyCode,
      location: e.location,
      altKey: e.altKey,
      ctrlKey: e.ctrlKey,
      shiftKey: e.shiftKey,
      metaKey: e.metaKey,
      repeat: e.repeat,
    }
    setLastKey(info)
    setHistory(prev => [info, ...prev.slice(0, 19)])
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Keycode Info</h2>
        <p className="text-sm text-gray-400">Press any key to see detailed event information</p>
      </div>

      {/* Capture area */}
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="flex items-center justify-center rounded-lg border-2 border-dashed border-gray-700 bg-gray-900 px-6 py-16 cursor-text focus:border-teal-400/50 focus:ring-2 focus:ring-teal-400/30 outline-none transition-colors"
      >
        {lastKey ? (
          <div className="text-center">
            <div className="text-6xl font-mono text-teal-400 mb-2">{lastKey.key === ' ' ? 'Space' : lastKey.key}</div>
            <p className="text-sm text-gray-400">Press another key</p>
          </div>
        ) : (
          <div className="text-center">
            <div className="text-4xl mb-2">⌨️</div>
            <p className="text-sm text-gray-400">Click here and press any key</p>
          </div>
        )}
      </div>

      {lastKey && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: 'event.key', value: lastKey.key },
            { label: 'event.code', value: lastKey.code },
            { label: 'event.keyCode', value: String(lastKey.keyCode) },
            { label: 'event.location', value: `${lastKey.location} (${LOCATION_LABELS[lastKey.location] || 'Unknown'})` },
            { label: 'Alt', value: lastKey.altKey ? '✓' : '✗' },
            { label: 'Ctrl', value: lastKey.ctrlKey ? '✓' : '✗' },
            { label: 'Shift', value: lastKey.shiftKey ? '✓' : '✗' },
            { label: 'Meta', value: lastKey.metaKey ? '✓' : '✗' },
            { label: 'Repeat', value: lastKey.repeat ? 'Yes' : 'No' },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-400">{label}</span>
                <CopyButton text={value} />
              </div>
              <code className="text-sm font-mono text-teal-300 mt-1 block break-all">{value}</code>
            </div>
          ))}
        </div>
      )}

      {/* History */}
      {history.length > 1 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-300">Recent Keys</span>
            <CopyButton
              text={history.map(h => `${h.key}\t${h.code}\t${h.keyCode}`).join('\n')}
            />
          </div>
          <div className="rounded-lg border border-gray-700 bg-gray-900 overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="px-3 py-2 text-left text-gray-400">Key</th>
                  <th className="px-3 py-2 text-left text-gray-400">Code</th>
                  <th className="px-3 py-2 text-left text-gray-400">KeyCode</th>
                </tr>
              </thead>
              <tbody>
                {history.slice(0, 10).map((h, i) => (
                  <tr key={i} className="border-b border-gray-800 last:border-0">
                    <td className="px-3 py-1.5 font-mono text-teal-300">{h.key === ' ' ? 'Space' : h.key}</td>
                    <td className="px-3 py-1.5 font-mono text-gray-300">{h.code}</td>
                    <td className="px-3 py-1.5 font-mono text-gray-300">{h.keyCode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}