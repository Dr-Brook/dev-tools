import { useState, useCallback, useRef } from 'react'
import TabSwitcher from '../shared/TabSwitcher'
import CopyButton from '../shared/CopyButton'

const TABS = [
  { id: 'text', label: 'Text Input' },
  { id: 'file', label: 'File Upload' },
]

export default function HexViewer() {
  const [activeTab, setActiveTab] = useState('text')
  const [textInput, setTextInput] = useState('')
  const [hexData, setHexData] = useState<number[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [bytesPerRow, setBytesPerRow] = useState(16)
  const fileRef = useRef<HTMLInputElement>(null)

  const processText = useCallback((text: string) => {
    const bytes = new TextEncoder().encode(text)
    setHexData(Array.from(bytes))
  }, [])

  const processFile = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      const buf = reader.result as ArrayBuffer
      // Limit to 64KB for display
      const slice = new Uint8Array(buf.slice(0, 65536))
      setHexData(Array.from(slice))
    }
    reader.readAsArrayBuffer(file)
  }, [])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }, [processFile])

  const asciiChar = (b: number) => (b >= 32 && b < 127) ? String.fromCharCode(b) : '.'

  const formatHex = () => {
    const lines: string[] = []
    for (let offset = 0; offset < hexData.length; offset += bytesPerRow) {
      const slice = hexData.slice(offset, offset + bytesPerRow)
      const hexPart = slice.map((b, i) => {
        const hex = b.toString(16).padStart(2, '0')
        return i === 8 ? ` ${hex}` : hex
      }).join(' ')
      const asciiPart = slice.map((b, i) => {
        const c = asciiChar(b)
        return i === 8 ? ` ${c}` : c
      }).join('')
      const offsetStr = offset.toString(16).padStart(8, '0')
      lines.push(`${offsetStr}  ${hexPart.padEnd(bytesPerRow * 3 + 1)}  |${asciiPart}|`)
    }
    return lines.join('\n')
  }

  const searchOffsets = searchTerm.trim() ? (() => {
    const q = searchTerm.trim().toLowerCase()
    const offsets: number[] = []
    // Search as hex bytes
    if (/^[0-9a-f ]+$/i.test(q)) {
      const searchBytes = q.split(/\s+/).map(h => parseInt(h, 16)).filter(n => !isNaN(n))
      if (searchBytes.length > 0) {
        for (let i = 0; i <= hexData.length - searchBytes.length; i++) {
          if (searchBytes.every((b, j) => hexData[i + j] === b)) {
            offsets.push(i)
          }
        }
      }
    }
    // Search as text
    if (offsets.length === 0) {
      const searchBytes = new TextEncoder().encode(q)
      for (let i = 0; i <= hexData.length - searchBytes.length; i++) {
        if (searchBytes.every((b, j) => hexData[i + j] === b)) {
          offsets.push(i)
        }
      }
    }
    return offsets
  })() : []

  const stats = {
    size: hexData.length,
    nullBytes: hexData.filter(b => b === 0).length,
    printable: hexData.filter(b => b >= 32 && b < 127).length,
    highBytes: hexData.filter(b => b > 127).length,
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Binary/Hex Viewer</h2>
        <p className="text-sm text-gray-400">View file or text content as a hex dump with ASCII sidebar</p>
      </div>

      <TabSwitcher tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === 'text' ? (
        <div className="flex flex-col gap-2">
          <textarea
            value={textInput}
            onChange={(e) => { setTextInput(e.target.value); processText(e.target.value) }}
            placeholder="Enter text to view as hex..."
            rows={4}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <input
            ref={fileRef}
            type="file"
            onChange={handleFileInput}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="rounded-lg border border-dashed border-gray-600 bg-gray-900 px-4 py-6 text-sm text-gray-400 hover:border-teal-400 hover:text-teal-300"
          >
            📁 Click to upload a file (max 64KB displayed)
          </button>
        </div>
      )}

      {hexData.length > 0 && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-2 text-center">
              <div className="text-gray-400">Size</div>
              <div className="text-gray-200 font-mono">{stats.size} bytes</div>
            </div>
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-2 text-center">
              <div className="text-gray-400">Null bytes</div>
              <div className="text-gray-200 font-mono">{stats.nullBytes}</div>
            </div>
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-2 text-center">
              <div className="text-gray-400">Printable</div>
              <div className="text-gray-200 font-mono">{stats.printable}</div>
            </div>
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-2 text-center">
              <div className="text-gray-400">High (0x80+)</div>
              <div className="text-gray-200 font-mono">{stats.highBytes}</div>
            </div>
          </div>

          {/* Search */}
          <div className="flex gap-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search hex (e.g. 48 65) or text..."
              className="flex-1 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-teal-400/50"
            />
            {searchOffsets.length > 0 && (
              <span className="flex items-center text-xs text-teal-400">
                {searchOffsets.length} match{searchOffsets.length > 1 ? 'es' : ''}
              </span>
            )}
          </div>

          {/* Bytes per row */}
          <div className="flex gap-2 items-center">
            <span className="text-sm text-gray-400">Bytes per row:</span>
            {[8, 16, 32].map(n => (
              <button
                key={n}
                onClick={() => setBytesPerRow(n)}
                className={`rounded px-2 py-1 text-xs ${bytesPerRow === n ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
              >
                {n}
              </button>
            ))}
          </div>

          {/* Hex dump */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-teal-400">Hex Dump</h3>
              <CopyButton text={formatHex()} />
            </div>
            <pre className="text-xs font-mono text-gray-300 overflow-x-auto overflow-y-auto max-h-96 whitespace-pre">
              {formatHex()}
            </pre>
          </div>
        </>
      )}
    </div>
  )
}