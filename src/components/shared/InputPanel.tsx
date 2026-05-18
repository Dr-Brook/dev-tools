import { useState, useCallback, useRef, type ChangeEvent, type DragEvent } from 'react'

interface InputPanelProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  fileUpload?: boolean
  onFileLoad?: (content: string, filename: string) => void
  className?: string
}

export default function InputPanel({
  label,
  value,
  onChange,
  placeholder = '',
  rows = 8,
  fileUpload = false,
  onFileLoad,
  className = '',
}: InputPanelProps) {
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(
    (file: File) => {
      const reader = new FileReader()
      reader.onload = () => {
        const result = reader.result as string
        onFileLoad?.(result, file.name)
      }
      reader.readAsText(file)
    },
    [onFileLoad]
  )

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  const handleFileInput = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">{label}</label>
        {fileUpload && (
          <button
            onClick={() => fileRef.current?.click()}
            className="text-xs text-teal-400 hover:text-teal-300"
          >
            Upload file
          </button>
        )}
      </div>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={fileUpload ? handleDrop : undefined}
        className={`relative rounded-lg border ${
          dragOver ? 'border-teal-400' : 'border-gray-700'
        }`}
      >
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className="w-full rounded-lg bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>
      {fileUpload && (
        <input
          ref={fileRef}
          type="file"
          className="hidden"
          onChange={handleFileInput}
        />
      )}
    </div>
  )
}