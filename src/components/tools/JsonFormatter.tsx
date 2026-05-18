import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import CopyButton from '../shared/CopyButton'

export default function JsonFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [indent, setIndent] = useState(2)

  const prettyPrint = () => {
    try {
      const parsed = JSON.parse(input)
      setOutput(JSON.stringify(parsed, null, indent))
      setError('')
    } catch (e) {
      setError((e as Error).message)
      setOutput('')
    }
  }

  const minify = () => {
    try {
      const parsed = JSON.parse(input)
      setOutput(JSON.stringify(parsed))
      setError('')
    } catch (e) {
      setError((e as Error).message)
      setOutput('')
    }
  }

  const validate = () => {
    try {
      JSON.parse(input)
      setError('')
      setOutput('✅ Valid JSON')
    } catch (e) {
      setError((e as Error).message)
      setOutput('')
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="Input JSON"
        value={input}
        onChange={setInput}
        placeholder='Paste JSON here, e.g. {"key": "value"}'
        rows={10}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={prettyPrint}
          className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
        >
          Pretty Print
        </button>
        <button
          onClick={minify}
          className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-700"
        >
          Minify
        </button>
        <button
          onClick={validate}
          className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-700"
        >
          Validate
        </button>
        <div className="flex items-center gap-2 ml-4">
          <label className="text-sm text-gray-400">Indent:</label>
          <select
            value={indent}
            onChange={(e) => setIndent(Number(e.target.value))}
            className="rounded bg-gray-800 px-2 py-1 text-sm text-gray-200"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
            <option value={1}>Tab</option>
          </select>
        </div>
        {input && <CopyButton text={input} className="ml-auto" />}
      </div>
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}
      {output && <OutputPanel label="Output" value={output} rows={10} />}
    </div>
  )
}