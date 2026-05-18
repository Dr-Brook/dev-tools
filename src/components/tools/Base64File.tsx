import { useState, useCallback, useRef } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'

export default function Base64File() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const [base64Input, setBase64Input] = useState('')
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState(0)
  const [mimeType, setMimeType] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback((file: File) => {
    setFileName(file.name)
    setFileSize(file.size)
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // result is "data:mimetype;base64,actualbase64"
      const base64Part = result.split(',')[1] || result
      setBase64Input(base64Part)
      setMimeType(file.type || 'application/octet-stream')
      setError('')

      // Create preview for images
      if (file.type.startsWith('image/')) {
        setPreviewUrl(result)
      } else {
        setPreviewUrl('')
      }
    }
    reader.readAsDataURL(file)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const handleDecode = useCallback(() => {
    if (!base64Input.trim()) return
    setError('')

    try {
      let data = base64Input.trim()
      // Remove data URL prefix if present
      if (data.startsWith('data:')) {
        const mimeMatch = data.match(/data:([^;]+);/)
        if (mimeMatch) setMimeType(mimeMatch[1])
        data = data.split(',')[1] || data
      }

      // Try to detect MIME type from content
      const detected = detectMimeType(data)
      if (detected && !base64Input.startsWith('data:')) setMimeType(detected)

      // Create preview URL
      const prefix = `data:${mimeType || detected || 'application/octet-stream'};base64,`
      setPreviewUrl(prefix + data)
    } catch (e) {
      setError(`Decode error: ${(e as Error).message}`)
    }
  }, [base64Input, mimeType])

  const download = () => {
    if (!base64Input.trim()) return
    try {
      let data = base64Input.trim()
      if (data.startsWith('data:')) {
        data = data.split(',')[1] || data
      }
      const binary = atob(data)
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i)
      }
      const blob = new Blob([bytes], { type: mimeType || 'application/octet-stream' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileName || 'decoded-file'
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      setError(`Download error: ${(e as Error).message}`)
    }
  }

  function detectMimeType(b64: string): string {
    // Decode first few bytes to check magic numbers
    try {
      const binary = atob(b64.substring(0, 16))
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)

      if (bytes[0] === 0x89 && bytes[1] === 0x50) return 'image/png'
      if (bytes[0] === 0xFF && bytes[1] === 0xD8) return 'image/jpeg'
      if (bytes[0] === 0x47 && bytes[1] === 0x49) return 'image/gif'
      if (bytes[0] === 0x52 && bytes[1] === 0x49) return 'image/webp'
      if (bytes[0] === 0x25 && bytes[1] === 0x50) return 'application/pdf'
      if (bytes[0] === 0x50 && bytes[1] === 0x4B) return 'application/zip'
    } catch {}
    return ''
  }

  function formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Base64 File Converter</h2>
        <p className="text-sm text-gray-400">Convert files to/from Base64 — drag and drop supported</p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setMode('encode')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            mode === 'encode' ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          File → Base64
        </button>
        <button
          onClick={() => setMode('decode')}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
            mode === 'decode' ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          Base64 → File
        </button>
      </div>

      {mode === 'encode' ? (
        <>
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-700 bg-gray-900 p-8 cursor-pointer hover:border-teal-400/50 transition-colors"
            onClick={() => fileRef.current?.click()}
          >
            <div className="text-4xl mb-2">📁</div>
            <p className="text-sm text-gray-400">Drop a file here or click to upload</p>
            {fileName && <p className="text-sm text-teal-400 mt-2">{fileName} ({formatSize(fileSize)})</p>}
            <input ref={fileRef} type="file" className="hidden" onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleFile(f)
            }} />
          </div>

          {base64Input && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
                  <span className="text-xs text-gray-400">File Name</span>
                  <p className="text-sm text-gray-200 font-mono">{fileName || 'Unknown'}</p>
                </div>
                <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
                  <span className="text-xs text-gray-400">MIME Type</span>
                  <p className="text-sm text-gray-200 font-mono">{mimeType || 'Unknown'}</p>
                </div>
                <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
                  <span className="text-xs text-gray-400">File Size</span>
                  <p className="text-sm text-gray-200 font-mono">{formatSize(fileSize)}</p>
                </div>
                <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
                  <span className="text-xs text-gray-400">Base64 Length</span>
                  <p className="text-sm text-gray-200 font-mono">{formatSize(base64Input.length)}</p>
                </div>
              </div>

              {previewUrl && mimeType.startsWith('image/') && (
                <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
                  <span className="text-xs text-gray-400 block mb-2">Preview</span>
                  <img src={previewUrl} alt="Preview" className="max-h-48 rounded" />
                </div>
              )}

              <OutputPanel label="Base64" value={base64Input} rows={8} />
            </>
          )}
        </>
      ) : (
        <>
          <InputPanel
            label="Base64 String"
            value={base64Input}
            onChange={setBase64Input}
            placeholder="Paste base64 string (with or without data: prefix)"
            rows={6}
          />

          <div className="flex gap-2">
            <button
              onClick={handleDecode}
              className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
            >
              Decode
            </button>
            {base64Input && (
              <button
                onClick={download}
                className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-700"
              >
                Download File
              </button>
            )}
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          {previewUrl && mimeType.startsWith('image/') && (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <span className="text-xs text-gray-400 block mb-2">Preview</span>
              <img src={previewUrl} alt="Preview" className="max-h-48 rounded" />
            </div>
          )}

          {mimeType && (
            <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
              <span className="text-xs text-gray-400">Detected MIME Type: </span>
              <span className="text-sm text-teal-300 font-mono">{mimeType}</span>
            </div>
          )}
        </>
      )}
    </div>
  )
}