import { useState, useMemo } from 'react'
import CopyButton from '../shared/CopyButton'

interface UnicodeChar {
  char: string
  name: string
  code: number
  category: string
}

// Sample of useful unicode characters organized by category
const UNICODE_DB: UnicodeChar[] = [
  // Arrows
  { char: '←', name: 'LEFTWARDS ARROW', code: 8592, category: 'Arrows' },
  { char: '→', name: 'RIGHTWARDS ARROW', code: 8594, category: 'Arrows' },
  { char: '↑', name: 'UPWARDS ARROW', code: 8593, category: 'Arrows' },
  { char: '↓', name: 'DOWNWARDS ARROW', code: 8595, category: 'Arrows' },
  { char: '↔', name: 'LEFT RIGHT ARROW', code: 8596, category: 'Arrows' },
  { char: '↕', name: 'UP DOWN ARROW', code: 8597, category: 'Arrows' },
  { char: '⇐', name: 'LEFTWARDS DOUBLE ARROW', code: 8656, category: 'Arrows' },
  { char: '⇒', name: 'RIGHTWARDS DOUBLE ARROW', code: 8658, category: 'Arrows' },
  { char: '⇑', name: 'UPWARDS DOUBLE ARROW', code: 8657, category: 'Arrows' },
  { char: '⇓', name: 'DOWNWARDS DOUBLE ARROW', code: 8659, category: 'Arrows' },
  { char: '↗', name: 'NORTH EAST ARROW', code: 8598, category: 'Arrows' },
  { char: '↘', name: 'SOUTH EAST ARROW', code: 8599, category: 'Arrows' },
  { char: '↙', name: 'SOUTH WEST ARROW', code: 8600, category: 'Arrows' },
  { char: '↖', name: 'NORTH WEST ARROW', code: 8601, category: 'Arrows' },
  // Math
  { char: '±', name: 'PLUS-MINUS SIGN', code: 177, category: 'Math' },
  { char: '×', name: 'MULTIPLICATION SIGN', code: 215, category: 'Math' },
  { char: '÷', name: 'DIVISION SIGN', code: 247, category: 'Math' },
  { char: '≠', name: 'NOT EQUAL TO', code: 8800, category: 'Math' },
  { char: '≤', name: 'LESS-THAN OR EQUAL TO', code: 8804, category: 'Math' },
  { char: '≥', name: 'GREATER-THAN OR EQUAL TO', code: 8805, category: 'Math' },
  { char: '≈', name: 'ALMOST EQUAL TO', code: 8776, category: 'Math' },
  { char: '∞', name: 'INFINITY', code: 8734, category: 'Math' },
  { char: '∑', name: 'N-ARY SUMMATION', code: 8721, category: 'Math' },
  { char: '∏', name: 'N-ARY PRODUCT', code: 8719, category: 'Math' },
  { char: '√', name: 'SQUARE ROOT', code: 8730, category: 'Math' },
  { char: '∫', name: 'INTEGRAL', code: 8747, category: 'Math' },
  { char: '∂', name: 'PARTIAL DIFFERENTIAL', code: 8706, category: 'Math' },
  { char: '∆', name: 'INCREMENT', code: 8710, category: 'Math' },
  { char: 'π', name: 'GREEK SMALL LETTER PI', code: 960, category: 'Math' },
  { char: '∇', name: 'NABLA', code: 8711, category: 'Math' },
  // Currency
  { char: '$', name: 'DOLLAR SIGN', code: 36, category: 'Currency' },
  { char: '€', name: 'EURO SIGN', code: 8364, category: 'Currency' },
  { char: '£', name: 'POUND SIGN', code: 163, category: 'Currency' },
  { char: '¥', name: 'YEN SIGN', code: 165, category: 'Currency' },
  { char: '₹', name: 'INDIAN RUPEE SIGN', code: 8377, category: 'Currency' },
  { char: '₩', name: 'WON SIGN', code: 8361, category: 'Currency' },
  { char: '₽', name: 'RUBLE SIGN', code: 8381, category: 'Currency' },
  { char: '₿', name: 'BITCOIN SIGN', code: 8383, category: 'Currency' },
  { char: '¢', name: 'CENT SIGN', code: 162, category: 'Currency' },
  { char: '¤', name: 'CURRENCY SIGN', code: 164, category: 'Currency' },
  // Symbols
  { char: '©', name: 'COPYRIGHT SIGN', code: 169, category: 'Symbols' },
  { char: '®', name: 'REGISTERED SIGN', code: 174, category: 'Symbols' },
  { char: '™', name: 'TRADE MARK SIGN', code: 8482, category: 'Symbols' },
  { char: '§', name: 'SECTION SIGN', code: 167, category: 'Symbols' },
  { char: '¶', name: 'PILCROW SIGN', code: 182, category: 'Symbols' },
  { char: '†', name: 'DAGGER', code: 8224, category: 'Symbols' },
  { char: '‡', name: 'DOUBLE DAGGER', code: 8225, category: 'Symbols' },
  { char: '•', name: 'BULLET', code: 8226, category: 'Symbols' },
  { char: '…', name: 'HORIZONTAL ELLIPSIS', code: 8230, category: 'Symbols' },
  { char: '°', name: 'DEGREE SIGN', code: 176, category: 'Symbols' },
  { char: '‰', name: 'PER MILLE SIGN', code: 8240, category: 'Symbols' },
  { char: '′', name: 'PRIME', code: 8242, category: 'Symbols' },
  { char: '″', name: 'DOUBLE PRIME', code: 8243, category: 'Symbols' },
  { char: '№', name: 'NUMERO SIGN', code: 8470, category: 'Symbols' },
  // Punctuation
  { char: '—', name: 'EM DASH', code: 8212, category: 'Punctuation' },
  { char: '–', name: 'EN DASH', code: 8211, category: 'Punctuation' },
  { char: '«', name: 'LEFT-POINTING DOUBLE ANGLE QUOTATION MARK', code: 171, category: 'Punctuation' },
  { char: '»', name: 'RIGHT-POINTING DOUBLE ANGLE QUOTATION MARK', code: 187, category: 'Punctuation' },
  { char: '„', name: 'DOUBLE LOW-9 QUOTATION MARK', code: 8222, category: 'Punctuation' },
  { char: '「', name: 'LEFT CORNER BRACKET', code: 12300, category: 'Punctuation' },
  { char: '」', name: 'RIGHT CORNER BRACKET', code: 12301, category: 'Punctuation' },
  // Box Drawing
  { char: '─', name: 'BOX DRAWINGS LIGHT HORIZONTAL', code: 9472, category: 'Box Drawing' },
  { char: '│', name: 'BOX DRAWINGS LIGHT VERTICAL', code: 9474, category: 'Box Drawing' },
  { char: '┌', name: 'BOX DRAWINGS LIGHT DOWN AND RIGHT', code: 9484, category: 'Box Drawing' },
  { char: '┐', name: 'BOX DRAWINGS LIGHT DOWN AND LEFT', code: 9488, category: 'Box Drawing' },
  { char: '└', name: 'BOX DRAWINGS LIGHT UP AND RIGHT', code: 9492, category: 'Box Drawing' },
  { char: '┘', name: 'BOX DRAWINGS LIGHT UP AND LEFT', code: 9496, category: 'Box Drawing' },
  { char: '├', name: 'BOX DRAWINGS LIGHT VERTICAL AND RIGHT', code: 9500, category: 'Box Drawing' },
  { char: '┤', name: 'BOX DRAWINGS LIGHT VERTICAL AND LEFT', code: 9508, category: 'Box Drawing' },
  { char: '┬', name: 'BOX DRAWINGS LIGHT DOWN AND HORIZONTAL', code: 9516, category: 'Box Drawing' },
  { char: '┴', name: 'BOX DRAWINGS LIGHT UP AND HORIZONTAL', code: 9524, category: 'Box Drawing' },
  { char: '┼', name: 'BOX DRAWINGS LIGHT VERTICAL AND HORIZONTAL', code: 9532, category: 'Box Drawing' },
  // Block Elements
  { char: '█', name: 'FULL BLOCK', code: 9608, category: 'Block' },
  { char: '▓', name: 'DARK SHADE', code: 9619, category: 'Block' },
  { char: '▒', name: 'MEDIUM SHADE', code: 9618, category: 'Block' },
  { char: '░', name: 'LIGHT SHADE', code: 9617, category: 'Block' },
  // Dingbats
  { char: '✓', name: 'CHECK MARK', code: 10003, category: 'Dingbats' },
  { char: '✗', name: 'BALLOT X', code: 10007, category: 'Dingbats' },
  { char: '✦', name: 'BLACK FOUR POINTED STAR', code: 10022, category: 'Dingbats' },
  { char: '★', name: 'BLACK STAR', code: 9733, category: 'Dingbats' },
  { char: '☆', name: 'WHITE STAR', code: 9734, category: 'Dingbats' },
  { char: '❤', name: 'HEAVY BLACK HEART', code: 10084, category: 'Dingbats' },
  { char: '☕', name: 'HOT BEVERAGE', code: 9749, category: 'Dingbats' },
  { char: '⚡', name: 'HIGH VOLTAGE SIGN', code: 9889, category: 'Dingbats' },
  // Greek
  { char: 'α', name: 'GREEK SMALL LETTER ALPHA', code: 945, category: 'Greek' },
  { char: 'β', name: 'GREEK SMALL LETTER BETA', code: 946, category: 'Greek' },
  { char: 'γ', name: 'GREEK SMALL LETTER GAMMA', code: 947, category: 'Greek' },
  { char: 'δ', name: 'GREEK SMALL LETTER DELTA', code: 948, category: 'Greek' },
  { char: 'ε', name: 'GREEK SMALL LETTER EPSILON', code: 949, category: 'Greek' },
  { char: 'ζ', name: 'GREEK SMALL LETTER ZETA', code: 950, category: 'Greek' },
  { char: 'η', name: 'GREEK SMALL LETTER ETA', code: 951, category: 'Greek' },
  { char: 'θ', name: 'GREEK SMALL LETTER THETA', code: 952, category: 'Greek' },
  { char: 'λ', name: 'GREEK SMALL LETTER LAMBDA', code: 955, category: 'Greek' },
  { char: 'μ', name: 'GREEK SMALL LETTER MU', code: 956, category: 'Greek' },
  { char: 'σ', name: 'GREEK SMALL LETTER SIGMA', code: 963, category: 'Greek' },
  { char: 'φ', name: 'GREEK SMALL LETTER PHI', code: 966, category: 'Greek' },
  { char: 'ω', name: 'GREEK SMALL LETTER OMEGA', code: 969, category: 'Greek' },
  // Subscript/Superscript
  { char: '¹', name: 'SUPERSCRIPT ONE', code: 185, category: 'Superscript' },
  { char: '²', name: 'SUPERSCRIPT TWO', code: 178, category: 'Superscript' },
  { char: '³', name: 'SUPERSCRIPT THREE', code: 179, category: 'Superscript' },
  { char: '⁰', name: 'SUPERSCRIPT ZERO', code: 8304, category: 'Superscript' },
  { char: 'ⁿ', name: 'SUPERSCRIPT LATIN SMALL LETTER N', code: 8319, category: 'Superscript' },
  { char: '₀', name: 'SUBSCRIPT ZERO', code: 8320, category: 'Superscript' },
  { char: '₁', name: 'SUBSCRIPT ONE', code: 8321, category: 'Superscript' },
  { char: '₂', name: 'SUBSCRIPT TWO', code: 8322, category: 'Superscript' },
]

const CATEGORIES = [...new Set(UNICODE_DB.map(c => c.category))]

function charToUtf8Hex(code: number): string {
  const bytes: number[] = []
  if (code < 0x80) {
    bytes.push(code)
  } else if (code < 0x800) {
    bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f))
  } else if (code < 0x10000) {
    bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f))
  } else {
    bytes.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f))
  }
  return bytes.map(b => b.toString(16).padStart(2, '0').toUpperCase()).join(' ')
}

function charToUtf16(code: number): string {
  if (code < 0x10000) return `U+${code.toString(16).padStart(4, '0').toUpperCase()}`
  const hi = Math.floor((code - 0x10000) / 0x400) + 0xD800
  const lo = ((code - 0x10000) % 0x400) + 0xDC00
  return `U+${hi.toString(16).toUpperCase()} U+${lo.toString(16).toUpperCase()}`
}

function htmlEntity(code: number): string {
  return code < 128 ? `&#${code};` : `&#x${code.toString(16).toUpperCase()};`
}

export default function UnicodeSearch() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selected, setSelected] = useState<UnicodeChar | null>(null)

  const filtered = useMemo(() => {
    let list = UNICODE_DB
    if (selectedCategory !== 'All') {
      list = list.filter(c => c.category === selectedCategory)
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.char === search ||
        `u+${c.code.toString(16)}`.includes(q) ||
        c.code.toString(10) === q
      )
    }
    return list
  }, [search, selectedCategory])

  // Also allow searching any Unicode code point
  const customCodePoint = useMemo(() => {
    const q = search.trim()
    // Check if it's a U+XXXX pattern or decimal number
    const hexMatch = q.match(/^U\+([0-9A-Fa-f]+)$/)
    if (hexMatch) {
      const code = parseInt(hexMatch[1], 16)
      if (code > 0 && code <= 0x10FFFF) return String.fromCodePoint(code)
    }
    return null
  }, [search])

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Unicode Search</h2>
        <p className="text-sm text-gray-400">Search characters by name, code point, or browse by category</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, code (U+0041), or character..."
          className="flex-1 min-w-48 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:ring-2 focus:ring-teal-400/50"
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100"
        >
          <option>All</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {customCodePoint && (
        <div className="rounded-lg border border-teal-400/30 bg-gray-900 p-4">
          <div className="text-center text-6xl mb-2">{customCodePoint}</div>
          <div className="text-center text-sm text-gray-400">Code point: U+{customCodePoint.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}</div>
          <div className="flex justify-center gap-2 mt-2">
            <CopyButton text={customCodePoint} />
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {filtered.map((c) => (
          <button
            key={c.code}
            onClick={() => setSelected(c)}
            className={`rounded-lg border p-2 text-center hover:bg-gray-800 transition-colors ${
              selected?.code === c.code ? 'border-teal-400 bg-gray-800' : 'border-gray-700'
            }`}
          >
            <div className="text-2xl mb-1">{c.char}</div>
            <div className="text-xs text-gray-400 truncate">{c.name}</div>
          </button>
        ))}
      </div>

      {selected && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-5xl mb-3">{selected.char}</div>
              <h3 className="text-sm font-semibold text-teal-400">{selected.name}</h3>
            </div>
            <div className="flex flex-col gap-1">
              <CopyButton text={selected.char} />
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded bg-gray-800 p-2">
              <span className="text-gray-400">Code Point:</span>
              <span className="text-gray-200 ml-2 font-mono">U+{selected.code.toString(16).toUpperCase().padStart(4, '0')}</span>
            </div>
            <div className="rounded bg-gray-800 p-2">
              <span className="text-gray-400">Decimal:</span>
              <span className="text-gray-200 ml-2 font-mono">{selected.code}</span>
            </div>
            <div className="rounded bg-gray-800 p-2">
              <span className="text-gray-400">UTF-8:</span>
              <span className="text-gray-200 ml-2 font-mono">{charToUtf8Hex(selected.code)}</span>
            </div>
            <div className="rounded bg-gray-800 p-2">
              <span className="text-gray-400">UTF-16:</span>
              <span className="text-gray-200 ml-2 font-mono">{charToUtf16(selected.code)}</span>
            </div>
            <div className="rounded bg-gray-800 p-2">
              <span className="text-gray-400">HTML Entity:</span>
              <span className="text-gray-200 ml-2 font-mono">{htmlEntity(selected.code)}</span>
            </div>
            <div className="rounded bg-gray-800 p-2">
              <span className="text-gray-400">Category:</span>
              <span className="text-gray-200 ml-2">{selected.category}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}