import { useState } from 'react'
import CopyButton from '../shared/CopyButton'

// Figlet-like font definitions (simplified built-in fonts)
const FONT_BLOCK: Record<string, string[]> = {
  'A': ['  █  ','█   █','█████','█   █','█   █'],
  'B': ['████ ','█   █','████ ','█   █','████ '],
  'C': [' ████','█    ','█    ','█    ',' ████'],
  'D': ['████ ','█   █','█   █','█   █','████ '],
  'E': ['█████','█    ','████ ','█    ','█████'],
  'F': ['█████','█    ','████ ','█    ','█    '],
  'G': [' ████','█    ','█  ██','█   █',' ████'],
  'H': ['█   █','█   █','█████','█   █','█   █'],
  'I': ['█████','  █  ','  █  ','  █  ','█████'],
  'J': ['█████','    █','    █','█   █',' ███ '],
  'K': ['█   █','█  █ ','███  ','█  █ ','█   █'],
  'L': ['█    ','█    ','█    ','█    ','█████'],
  'M': ['█   █','██ ██','█ █ █','█   █','█   █'],
  'N': ['█   █','██  █','█ █ █','█  ██','█   █'],
  'O': [' ███ ','█   █','█   █','█   █',' ███ '],
  'P': ['████ ','█   █','████ ','█    ','█    '],
  'Q': [' ███ ','█   █','█ █ █','█  █ ',' ██ █'],
  'R': ['████ ','█   █','████ ','█  █ ','█   █'],
  'S': [' ████','█    ',' ███ ','    █','████ '],
  'T': ['█████','  █  ','  █  ','  █  ','  █  '],
  'U': ['█   █','█   █','█   █','█   █',' ███ '],
  'V': ['█   █','█   █','█   █',' █ █ ','  █  '],
  'W': ['█   █','█   █','█ █ █','██ ██','█   █'],
  'X': ['█   █',' █ █ ','  █  ',' █ █ ','█   █'],
  'Y': ['█   █',' █ █ ','  █  ','  █  ','  █  '],
  'Z': ['█████','   █ ','  █  ',' █   ','█████'],
  '0': [' ███ ','█  ██','█ █ █','██  █',' ███ '],
  '1': ['  █  ',' ██  ','  █  ','  █  ',' ███ '],
  '2': [' ███ ','█   █','   █ ','  █  ','█████'],
  '3': ['████ ','    █',' ███ ','    █','████ '],
  '4': ['█   █','█   █','█████','    █','    █'],
  '5': ['█████','█    ','████ ','    █','████ '],
  '6': [' ███ ','█    ','████ ','█   █',' ███ '],
  '7': ['█████','    █','   █ ','  █  ','  █  '],
  '8': [' ███ ','█   █',' ███ ','█   █',' ███ '],
  '9': [' ███ ','█   █',' ████','    █',' ███ '],
  ' ': ['     ','     ','     ','     ','     '],
  '!': ['  █  ','  █  ','  █  ','     ','  █  '],
  '.': ['     ','     ','     ','     ','  █  '],
  ',': ['     ','     ','     ','  █  ',' █   '],
  '?': [' ███ ','█   █','  ██ ','     ','  █  '],
  '-': ['     ','     ','█████','     ','     '],
  '+': ['     ','  █  ','█████','  █  ','     '],
  '=': ['     ','█████','     ','█████','     '],
  ':': ['     ','  █  ','     ','  █  ','     '],
  '/': ['    █','   █ ','  █  ',' █   ','█    '],
}

const FONT_SHADOW: Record<string, string[]> = {}
for (const [ch, lines] of Object.entries(FONT_BLOCK)) {
  FONT_SHADOW[ch] = lines.map((line) => {
    return line.replace(/█/g, '▓')
  })
}

// Simple 3-line font
const FONT_MINI: Record<string, string[]> = {
  'A': [' ██ ','|  |','|__|'], 'B': ['|__ ','|  |','|__|'], 'C': [' __ ','|  ','|__|'],
  'D': ['|__ ','|  |','|__|'], 'E': ['|__ ','|__ ','|__|'], 'F': ['|__ ','|__ ','|   '],
  'G': [' __ ','|__ ','|__|'], 'H': ['|  |','|__|','|  |'], 'I': [' __ ',' |  ',' __ '],
  'J': [' __|','  |','|_| '], 'K': ['|  |','|__ ','|  |'], 'L': ['|   ','|   ','|__|'],
  'M': ['|  |','|\\/|','|  |'], 'N': ['|  |','|\\ |','| \\|'], 'O': [' __ ','|  |','|__|'],
  'P': ['|__ ','|  |','|   '], 'Q': [' __ ','|  |','|__\\'], 'R': ['|__ ','|  |','|  |'],
  'S': [' __ ','|__ ',' __|'], 'T': ['___ ',' |  ',' |  '], 'U': ['|  |','|  |','|__|'],
  'V': ['|  |','|  |',' \\/ '], 'W': ['|  |','|  |','|/\\|'], 'X': ['|  |',' \\/ ','|  |'],
  'Y': ['\\  /',' \\/ ',' |  '], 'Z': ['___',' / ','/__'], ' ': ['   ','   ','   '],
  '!': ['| ','| ','. '], '.': ['  ','  ','. '], '-': ['   ','___','   '],
  '0': [' __ ','|  |','|__|'], '1': [' | ','| |',' |_|'], '2': ['__ ','  |','__|'],
  '3': ['__ ','__|','__|'], '4': ['|  |','|__|','   |'], '5': ['|__ ','|__ ',' __|'],
  '6': ['|__ ','|__ ','|__|'], '7': ['___','  |','  |'], '8': ['__ ','|__|','|__|'],
  '9': ['|__|',' __|',' __|'],
}

function renderAscii(text: string, font: 'block' | 'mini' | 'shadow'): string {
  const upper = text.toUpperCase()
  const fontData = font === 'block' ? FONT_BLOCK : font === 'shadow' ? FONT_SHADOW : FONT_MINI
  const height = font === 'mini' ? 3 : 5
  const lines: string[] = Array(height).fill('')

  for (const ch of upper) {
    const glyph = fontData[ch]
    if (glyph) {
      for (let row = 0; row < height; row++) {
        lines[row] += glyph[row] + ' '
      }
    } else {
      for (let row = 0; row < height; row++) {
        lines[row] += '   '
      }
    }
  }

  return lines.join('\n')
}

const FONTS = [
  { id: 'block' as const, name: 'Block' },
  { id: 'mini' as const, name: 'Mini' },
  { id: 'shadow' as const, name: 'Shadow' },
]

export default function AsciiArt() {
  const [text, setText] = useState('HELLO')
  const [font, setFont] = useState<'block' | 'mini' | 'shadow'>('block')

  const output = text ? renderAscii(text, font) : ''

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2 flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Text</label>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter text..."
            maxLength={20}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-300">Font</label>
          <div className="flex flex-col gap-1">
            {FONTS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFont(f.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  font === f.id ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {output && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">Output</label>
            <CopyButton text={output} />
          </div>
          <pre className="rounded-lg border border-gray-700 bg-gray-900 p-4 text-sm text-teal-400 font-mono overflow-x-auto whitespace-pre">
            {output}
          </pre>
        </div>
      )}

      <div className="rounded-lg border border-gray-700 bg-gray-900 p-3 text-xs text-gray-500">
        Supports letters A-Z, digits 0-9, and basic punctuation. Max 20 characters.
      </div>
    </div>
  )
}