import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import CopyButton from '../shared/CopyButton'

interface ProtoField {
  fieldNumber: number
  wireType: number
  wireTypeLabel: string
  value: string | number | ProtoField[]
  raw: string
}

const WIRE_TYPES: Record<number, string> = {
  0: 'Varint',
  1: '64-bit',
  2: 'Length-delimited',
  5: '32-bit',
}

function decodeVarint(data: Uint8Array, offset: number): { value: number; bytesRead: number } {
  let result = 0
  let shift = 0
  let bytesRead = 0
  while (offset + bytesRead < data.length) {
    const byte = data[offset + bytesRead]
    result |= (byte & 0x7f) << shift
    bytesRead++
    if ((byte & 0x80) === 0) break
    shift += 7
    if (shift >= 64) throw new Error('Varint too long')
  }
  return { value: result, bytesRead }
}

function decodeProtobuf(hex: string): ProtoField[] {
  const cleanHex = hex.replace(/\s+/g, '').replace(/0x/gi, '')
  if (cleanHex.length % 2 !== 0) throw new Error('Invalid hex string: odd number of characters')

  const data = new Uint8Array(cleanHex.length / 2)
  for (let i = 0; i < cleanHex.length; i += 2) {
    data[i / 2] = parseInt(cleanHex.slice(i, i + 2), 16)
  }

  const fields: ProtoField[] = []
  let offset = 0

  while (offset < data.length) {
    const { value: tag, bytesRead: tagBytes } = decodeVarint(data, offset)
    offset += tagBytes

    const fieldNumber = tag >>> 3
    const wireType = tag & 0x07
    const wireTypeLabel = WIRE_TYPES[wireType] ?? `Unknown(${wireType})`

    if (fieldNumber === 0) throw new Error('Invalid field number 0')

    let value: string | number | ProtoField[] = '' as string | number | ProtoField[]
    let raw: string = ''

    switch (wireType) {
      case 0: { // Varint
        const { value: v, bytesRead } = decodeVarint(data, offset)
        offset += bytesRead
        value = v as string | number | ProtoField[]
        raw = v.toString()
        break
      }
      case 1: { // 64-bit
        if (offset + 8 > data.length) throw new Error('Unexpected end of data for 64-bit field')
        const bytes = Array.from(data.slice(offset, offset + 8))
        const view = new DataView(data.buffer, data.byteOffset + offset, 8)
        value = view.getFloat64(0, true) as string | number | ProtoField[]
        raw = bytes.map(b => b.toString(16).padStart(2, '0')).join(' ')
        offset += 8
        break
      }
      case 2: { // Length-delimited
        const { value: len, bytesRead: lenBytes } = decodeVarint(data, offset)
        offset += lenBytes
        if (offset + len > data.length) throw new Error(`Unexpected end of data for length-delimited field (need ${len} bytes)`)
        const bytes = data.slice(offset, offset + len)
        try {
          const str = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
          const printable = [...str].filter(c => c.charCodeAt(0) >= 32 && c.charCodeAt(0) < 127).length
          if (printable / str.length > 0.7 && str.length > 0) {
            value = str as string | number | ProtoField[]
          } else {
            try {
              const nested = decodeProtobuf(Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(''))
              if (nested.length > 0) {
                value = nested as string | number | ProtoField[]
              } else {
                value = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ') as string | number | ProtoField[]
              }
            } catch {
              value = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ') as string | number | ProtoField[]
            }
          }
        } catch {
          value = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ') as string | number | ProtoField[]
        }
        raw = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join(' ')
        offset += len
        break
      }
      case 5: { // 32-bit
        if (offset + 4 > data.length) throw new Error('Unexpected end of data for 32-bit field')
        const view = new DataView(data.buffer, data.byteOffset + offset, 4)
        value = view.getFloat32(0, true) as string | number | ProtoField[]
        raw = Array.from(data.slice(offset, offset + 4)).map(b => b.toString(16).padStart(2, '0')).join(' ')
        offset += 4
        break
      }
      default:
        throw new Error(`Unsupported wire type: ${wireType}`)
    }

    fields.push({ fieldNumber, wireType, wireTypeLabel, value, raw })
  }

  return fields
}

function renderValue(value: string | number | ProtoField[], indent: number = 0): string {
  if (Array.isArray(value)) {
    return value.map(f => renderField(f, indent + 1)).join('\n')
  }
  return String(value)
}

function renderField(field: ProtoField, indent: number = 0): string {
  const prefix = '  '.repeat(indent)
  if (Array.isArray(field.value)) {
    return `${prefix}Field ${field.fieldNumber} (${field.wireTypeLabel}):\n${renderValue(field.value, indent)}`
  }
  return `${prefix}Field ${field.fieldNumber} (${field.wireTypeLabel}): ${field.value}`
}

export default function ProtobufDecoder() {
  const [input, setInput] = useState('')
  const [fields, setFields] = useState<ProtoField[] | null>(null)
  const [error, setError] = useState('')

  const decode = () => {
    const hex = input.trim()
    if (!hex) return
    setError('')
    try {
      setFields(decodeProtobuf(hex))
    } catch (e) {
      setError((e as Error).message)
      setFields(null)
    }
  }

  const loadExample = () => {
    // Simple example: field 1 = "hello" (varint tag + length + string), field 2 = 150 (varint)
    setInput('0a 05 68 65 6c 6c 6f 10 96 01')
  }

  const jsonOutput = fields ? JSON.stringify(fields.map(f => ({
    field: f.fieldNumber,
    wireType: f.wireTypeLabel,
    value: Array.isArray(f.value) ? '[nested message]' : f.value,
  })), null, 2) : ''

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Protobuf Decoder</h2>
        <p className="text-sm text-gray-400">Decode raw protobuf wire format from hex bytes</p>
      </div>

      <InputPanel
        label="Hex-encoded protobuf message"
        value={input}
        onChange={setInput}
        placeholder="Paste hex bytes (e.g. 0a 05 68 65 6c 6c 6f 10 96 01)"
        rows={4}
      />

      <div className="flex gap-2">
        <button
          onClick={decode}
          className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
        >
          Decode
        </button>
        <button
          onClick={loadExample}
          className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-600"
        >
          Load Example
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {fields && (
        <div className="space-y-4">
          {/* Tree view */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <h3 className="text-sm font-semibold text-teal-400 mb-2">🌳 Decoded Fields</h3>
            <div className="space-y-2">
              {fields.map((field, i) => (
                <div key={i} className="rounded bg-gray-800 p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-teal-300 font-mono text-sm">Field {field.fieldNumber}</span>
                      <span className="text-gray-500 text-xs ml-2">({field.wireTypeLabel})</span>
                    </div>
                    <CopyButton text={String(Array.isArray(field.value) ? '[nested]' : field.value)} />
                  </div>
                  <div className="mt-1">
                    {Array.isArray(field.value) ? (
                      <div className="ml-4 border-l border-gray-700 pl-3 space-y-1">
                        {field.value.map((nested, ni) => (
                          <div key={ni} className="text-sm">
                            <span className="text-teal-300 font-mono">Field {nested.fieldNumber}</span>
                            <span className="text-gray-500 text-xs ml-1">({nested.wireTypeLabel})</span>
                            <span className="text-gray-200 ml-2">
                              {Array.isArray(nested.value) ? '[nested]' : String(nested.value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-gray-200 font-mono text-sm break-all">{String(field.value)}</div>
                    )}
                  </div>
                  <div className="text-xs text-gray-500 mt-1 font-mono">Raw: {field.raw.slice(0, 60)}{field.raw.length > 60 ? '...' : ''}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Text representation */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-teal-400">📄 Text View</h3>
              <CopyButton text={fields.map(f => renderField(f)).join('\n')} />
            </div>
            <pre className="text-sm text-gray-200 font-mono whitespace-pre-wrap">
              {fields.map(f => renderField(f)).join('\n')}
            </pre>
          </div>

          {/* JSON output */}
          <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-teal-400">📋 JSON</h3>
              <CopyButton text={jsonOutput} />
            </div>
            <pre className="text-sm text-gray-200 font-mono whitespace-pre-wrap overflow-x-auto">
              {jsonOutput}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}