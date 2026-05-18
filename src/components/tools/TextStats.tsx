import { useState, useMemo } from 'react'
import InputPanel from '../shared/InputPanel'

interface Stats {
  characters: number
  charactersNoSpaces: number
  words: number
  sentences: number
  paragraphs: number
  bytes: number
  readingTime: string
  topWords: { word: string; count: number }[]
}

function analyze(text: string): Stats {
  const characters = text.length
  const charactersNoSpaces = text.replace(/\s/g, '').length
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const sentences = text.trim() ? (text.match(/[.!?]+/g) || []).length || (text.trim() ? 1 : 0) : 0
  const paragraphs = text.trim() ? text.split(/\n\s*\n/).filter((p) => p.trim()).length || 1 : 0
  const bytes = new Blob([text]).size
  const readingTime = Math.max(1, Math.ceil(words / 200))

  // Word frequency
  const wordMap: Record<string, number> = {}
  const cleanWords = text.toLowerCase().replace(/[^\w\s]/g, '').trim().split(/\s+/)
  for (const w of cleanWords) {
    if (w.length > 1) {
      wordMap[w] = (wordMap[w] || 0) + 1
    }
  }
  const topWords = Object.entries(wordMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word, count]) => ({ word, count }))

  return {
    characters,
    charactersNoSpaces,
    words,
    sentences,
    paragraphs,
    bytes,
    readingTime: words === 0 ? '0m' : readingTime === 1 ? '< 1m' : `~${readingTime}m`,
    topWords,
  }
}

export default function TextStats() {
  const [input, setInput] = useState('')

  const stats = useMemo(() => analyze(input), [input])

  const statItems = [
    { label: 'Characters', value: stats.characters },
    { label: 'Characters (no spaces)', value: stats.charactersNoSpaces },
    { label: 'Words', value: stats.words },
    { label: 'Sentences', value: stats.sentences },
    { label: 'Paragraphs', value: stats.paragraphs },
    { label: 'Bytes', value: stats.bytes },
    { label: 'Reading Time', value: stats.readingTime },
  ]

  return (
    <div className="flex flex-col gap-4">
      <InputPanel
        label="Input Text"
        value={input}
        onChange={setInput}
        placeholder="Type or paste text to analyze..."
        rows={8}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {statItems.map((item) => (
          <div key={item.label} className="rounded-lg border border-gray-700 bg-gray-900 p-3">
            <div className="text-xs text-gray-500">{item.label}</div>
            <div className="text-lg font-semibold text-gray-100">{item.value}</div>
          </div>
        ))}
      </div>

      {stats.topWords.length > 0 && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-3">
          <div className="text-sm font-medium text-gray-300 mb-2">Most Common Words</div>
          <div className="flex flex-col gap-1">
            {stats.topWords.map(({ word, count }) => (
              <div key={word} className="flex items-center justify-between text-sm">
                <span className="font-mono text-gray-200">{word}</span>
                <span className="text-gray-500">{count}×</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}