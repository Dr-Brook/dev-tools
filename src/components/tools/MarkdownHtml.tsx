import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'
import OutputPanel from '../shared/OutputPanel'
import { marked } from 'marked'

export default function MarkdownHtml() {
  const [input, setInput] = useState('')

  const html = useMemo(() => {
    if (!input) return ''
    try {
      return marked.parse(input) as string
    } catch (e) {
      return `Error: ${(e as Error).message}`
    }
  }, [input])

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="Markdown Input"
        value={input}
        onChange={setInput}
        placeholder="# Hello World\n\nWrite **markdown** here..."
        rows={12}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Preview</label>
          <div
            className="prose prose-invert max-w-none rounded-lg border border-gray-700 bg-gray-900 p-4 text-sm text-gray-200 overflow-auto"
            style={{ minHeight: '200px' }}
            dangerouslySetInnerHTML={{ __html: html || '<span class="text-gray-600">Preview will appear here...</span>' }}
          />
        </div>

        <OutputPanel label="HTML Output" value={html} rows={12} />
      </div>
    </div>
  )
}