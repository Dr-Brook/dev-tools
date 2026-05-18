import { useState } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'

function formatGraphQL(input: string): string {
  // Basic GraphQL formatter
  let output = ''
  let indent = 0
  let inString = false
  let stringChar = ''
  let prevChar = ''

  for (let i = 0; i < input.length; i++) {
    const ch = input[i]

    // Handle strings
    if (inString) {
      output += ch
      if (ch === stringChar && prevChar !== '\\') inString = false
      prevChar = ch
      continue
    }

    if (ch === '"' || ch === "'") {
      inString = true
      stringChar = ch
      output += ch
      prevChar = ch
      continue
    }

    if (ch === '{') {
      output += ' {\n'
      indent++
      output += '  '.repeat(indent)
    } else if (ch === '}') {
      indent = Math.max(0, indent - 1)
      output += '\n' + '  '.repeat(indent) + '}'
    } else if (ch === '(') {
      output += '('
    } else if (ch === ')') {
      output += ')'
    } else if (ch === ',') {
      output += '\n' + '  '.repeat(indent)
    } else if (ch === '\n' || ch === '\r') {
      // Skip existing newlines, we'll add our own
    } else if (ch === ' ' || ch === '\t') {
      // Collapse whitespace
      if (output.length > 0 && output[output.length - 1] !== ' ' && output[output.length - 1] !== '\n') {
        output += ' '
      }
    } else {
      output += ch
    }

    prevChar = ch
  }

  // Clean up multiple spaces
  output = output.replace(/  +/g, ' ')
  // Clean up spaces before braces
  output = output.replace(/ \n/g, '\n')
  // Remove trailing whitespace
  output = output.split('\n').map(l => l.trimEnd()).join('\n')

  return output
}

export default function GraphQLFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const format = () => {
    try {
      if (!input.trim()) { setOutput(''); setError(''); return }
      const formatted = formatGraphQL(input)
      setOutput(formatted)
      setError('')
    } catch (e) {
      setError((e as Error).message)
      setOutput('')
    }
  }

  const minify = () => {
    try {
      if (!input.trim()) { setOutput(''); setError(''); return }
      // Remove comments and collapse whitespace
      const minified = input
        .replace(/#[^\n]*/g, '')
        .replace(/\s+/g, ' ')
        .replace(/\s*([{}(),:])\s*/g, '$1')
        .trim()
      setOutput(minified)
      setError('')
    } catch (e) {
      setError((e as Error).message)
      setOutput('')
    }
  }

  const loadSample = () => {
    setInput(`query GetUser($id: ID!) {
  user(id: $id) {
    id
    name
    email
    posts(limit: 10) {
      title
      createdAt
      comments {
        body
        author {
          name
        }
      }
    }
    followers {
      id
      name
    }
  }
}`)
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">GraphQL Formatter</h2>
        <p className="text-sm text-gray-400">Format and minify GraphQL queries and mutations</p>
      </div>

      <InputPanel
        label="GraphQL"
        value={input}
        onChange={setInput}
        placeholder="Paste GraphQL query/mutation/subscription here..."
        rows={10}
      />

      <div className="flex gap-2">
        <button
          onClick={format}
          className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
        >
          Format
        </button>
        <button
          onClick={minify}
          className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-700"
        >
          Minify
        </button>
        <button
          onClick={loadSample}
          className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-gray-200 hover:bg-gray-700"
        >
          Sample
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {output && (
        <OutputPanel label="Formatted" value={output} rows={15} />
      )}
    </div>
  )
}