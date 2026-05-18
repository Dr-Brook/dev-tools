import { useState, useRef, useCallback } from 'react'
import CopyButton from '../shared/CopyButton'
import TabSwitcher from '../shared/TabSwitcher'

const TABS = [
  { id: 'editor', label: 'Editor' },
  { id: 'source', label: 'Source' },
]

interface ToolbarBtn {
  cmd: string
  icon: string
  title: string
  className?: string
  value?: string
}

const toolbarGroups: ToolbarBtn[][] = [
  [
    { cmd: 'bold', icon: 'B', title: 'Bold', className: 'font-bold' },
    { cmd: 'italic', icon: 'I', title: 'Italic', className: 'italic' },
    { cmd: 'underline', icon: 'U', title: 'Underline', className: 'underline' },
    { cmd: 'strikeThrough', icon: 'S', title: 'Strikethrough', className: 'line-through' },
  ],
  [
    { cmd: 'insertUnorderedList', icon: '• List', title: 'Unordered List' },
    { cmd: 'insertOrderedList', icon: '1. List', title: 'Ordered List' },
  ],
  [
    { cmd: 'justifyLeft', icon: '⬅', title: 'Align Left' },
    { cmd: 'justifyCenter', icon: '↔', title: 'Align Center' },
    { cmd: 'justifyRight', icon: '➡', title: 'Align Right' },
  ],
  [
    { cmd: 'formatBlock', icon: 'H1', title: 'Heading 1', value: 'h1' },
    { cmd: 'formatBlock', icon: 'H2', title: 'Heading 2', value: 'h2' },
    { cmd: 'formatBlock', icon: 'P', title: 'Paragraph', value: 'p' },
    { cmd: 'formatBlock', icon: 'Code', title: 'Code Block', value: 'pre' },
  ],
]

export default function HtmlEditor() {
  const [activeTab, setActiveTab] = useState('editor')
  const [sourceHtml, setSourceHtml] = useState('<h1>Hello World</h1>\n<p>Start editing...</p>')
  const editorRef = useRef<HTMLDivElement>(null)

  const execCommand = useCallback((cmd: string, value?: string) => {
    document.execCommand(cmd, false, value)
    editorRef.current?.focus()
  }, [])

  const syncToSource = useCallback(() => {
    if (editorRef.current) {
      setSourceHtml(editorRef.current.innerHTML)
    }
  }, [])

  const syncToEditor = useCallback(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = sourceHtml
    }
  }, [sourceHtml])

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">HTML WYSIWYG Editor</h2>
        <p className="text-sm text-gray-400">Rich text editing with source code view</p>
      </div>

      <TabSwitcher tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === 'editor' ? (
        <div className="flex flex-col gap-2">
          {/* Toolbar */}
          <div className="flex flex-wrap gap-1 rounded-lg bg-gray-900 p-2 border border-gray-700">
            {toolbarGroups.map((group, gi) => (
              <div key={gi} className="flex gap-1">
                {group.map((btn) => (
                  <button
                    key={btn.cmd + (btn.value ?? '')}
                    onClick={() => execCommand(btn.cmd, btn.value)}
                    title={btn.title}
                    className={`rounded px-2 py-1 text-xs hover:bg-gray-700 text-gray-300 hover:text-gray-100 ${btn.className ?? ''}`}
                  >
                    {btn.icon}
                  </button>
                ))}
                {gi < toolbarGroups.length - 1 && <span className="w-px bg-gray-700 mx-1" />}
              </div>
            ))}
            {/* Link button */}
            <button
              onClick={() => {
                const url = prompt('Enter URL:')
                if (url) execCommand('createLink', url)
              }}
              title="Insert Link"
              className="rounded px-2 py-1 text-xs hover:bg-gray-700 text-gray-300 hover:text-gray-100"
            >
              🔗 Link
            </button>
            <button
              onClick={() => execCommand('removeFormat')}
              title="Clear Formatting"
              className="rounded px-2 py-1 text-xs hover:bg-gray-700 text-gray-300 hover:text-gray-100"
            >
              ✕ Clear
            </button>
          </div>

          {/* Editable area */}
          <div
            ref={editorRef}
            contentEditable
            onInput={syncToSource}
            className="min-h-64 rounded-lg border border-gray-700 bg-white p-4 text-black focus:ring-2 focus:ring-teal-400/50 overflow-y-auto"
            style={{ fontSize: '14px' }}
          />

          {/* Sync button */}
          <button
            onClick={() => { syncToSource(); setActiveTab('source') }}
            className="rounded-lg bg-gray-700 px-3 py-1.5 text-xs text-gray-200 hover:bg-gray-600 self-start"
          >
            View Source →
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">HTML Source</label>
            <CopyButton text={sourceHtml} />
          </div>
          <textarea
            value={sourceHtml}
            onChange={(e) => setSourceHtml(e.target.value)}
            rows={12}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 font-mono text-sm text-gray-100 focus:ring-2 focus:ring-teal-400/50"
          />
          <button
            onClick={() => { syncToEditor(); setActiveTab('editor') }}
            className="rounded-lg bg-gray-700 px-3 py-1.5 text-xs text-gray-200 hover:bg-gray-600 self-start"
          >
            ← Back to Editor
          </button>
        </div>
      )}

      {/* Preview */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-teal-400">Preview</h3>
          <CopyButton text={activeTab === 'source' ? sourceHtml : (editorRef.current?.innerHTML ?? sourceHtml)} />
        </div>
        <div
          className="prose prose-invert max-w-none rounded border border-gray-700 bg-white p-4 text-black min-h-24"
          dangerouslySetInnerHTML={{ __html: activeTab === 'source' ? sourceHtml : (editorRef.current?.innerHTML ?? sourceHtml) }}
        />
      </div>
    </div>
  )
}