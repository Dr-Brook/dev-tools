import { useState } from 'react'
import { uuidV4, uuidV7, bulkUuidV4, bulkUuidV7, formatUuid, type UuidFormat } from '../../lib/uuid'
import CopyButton from '../shared/CopyButton'

export default function UuidGenerator() {
  const [uuids, setUuids] = useState<{ id: string; version: 4 | 7 }[]>([])
  const [version, setVersion] = useState<4 | 7>(4)
  const [format, setFormat] = useState<UuidFormat>('lowercase')
  const [bulkCount, setBulkCount] = useState(1)

  const generate = () => {
    if (bulkCount === 1) {
      const id = version === 4 ? uuidV4() : uuidV7()
      setUuids([{ id, version }])
    } else {
      const ids = version === 4 ? bulkUuidV4(bulkCount) : bulkUuidV7(bulkCount)
      setUuids(ids.map((id) => ({ id, version })))
    }
  }

  const allText = uuids.map((u) => formatUuid(u.id, format)).join('\n')

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Version</label>
          <select
            value={version}
            onChange={(e) => setVersion(Number(e.target.value) as 4 | 7)}
            className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
          >
            <option value={4}>UUID v4 (Random)</option>
            <option value={7}>UUID v7 (Time-ordered)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Count</label>
          <input
            type="number"
            min={1}
            max={1000}
            value={bulkCount}
            onChange={(e) => setBulkCount(Math.min(1000, Math.max(1, Number(e.target.value) || 1)))}
            className="w-24 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Format</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as UuidFormat)}
            className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-200"
          >
            <option value="lowercase">lowercase</option>
            <option value="uppercase">UPPERCASE</option>
            <option value="no-dashes">no-dashes</option>
          </select>
        </div>

        <button
          onClick={generate}
          className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
        >
          Generate
        </button>
      </div>

      {uuids.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">
              {uuids.length} UUID{uuids.length !== 1 ? 's' : ''}
            </span>
            <CopyButton text={allText} />
          </div>
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 font-mono text-sm max-h-64 overflow-y-auto">
            {uuids.map((u, i) => (
              <div key={i} className="flex items-center gap-2 py-0.5">
                <span className="text-xs text-gray-600">v{u.version}</span>
                <span className="text-gray-200">{formatUuid(u.id, format)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}