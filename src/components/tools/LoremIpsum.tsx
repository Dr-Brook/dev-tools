import { useState } from 'react'
import OutputPanel from '../shared/OutputPanel'

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia',
  'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum', 'perspiciatis', 'unde',
  'omnis', 'iste', 'natus', 'error', 'voluptatem', 'accusantium', 'doloremque',
  'laudantium', 'totam', 'rem', 'aperiam', 'eaque', 'ipsa', 'quae', 'ab', 'illo',
  'inventore', 'veritatis', 'quasi', 'architecto', 'beatae', 'vitae', 'dicta',
  'explicabo', 'nemo', 'ipsam', 'quia', 'voluptas', 'aspernatur', 'aut', 'odit',
  'fugit', 'consequuntur', 'magni', 'dolores', 'eos', 'ratione', 'sequi', 'nesciunt',
  'neque', 'porro', 'quisquam', 'neminem', 'adipisci', 'velit', 'possimus', 'assumenda',
  'repellat', 'harum', 'quidem', 'iure', 'similique', 'magni', 'tempora', 'magnam',
  'aliquam', 'quaerat', 'voluptatem', 'adipisci', 'asperiores', 'repellendus',
  'doloribus', 'blanditiis', 'praesentium', 'voluptatum', 'deleniti', 'atque',
  'corrupti', 'quos', 'quas', 'molestias', 'excepturi', 'occaecati', 'cupiditate',
  'provident', 'similique', 'mollitia', 'animi', 'sapiente', 'delectus', 'rerum',
]

function generateWord(): string {
  return LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]
}

function generateSentence(startWithLorem: boolean, wordCount?: number): string {
  const count = wordCount || (6 + Math.floor(Math.random() * 10))
  const words: string[] = []
  for (let i = 0; i < count; i++) {
    words.push(generateWord())
  }
  if (startWithLorem && words.length >= 2) {
    words[0] = 'lorem'
    words[1] = 'ipsum'
  }
  words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1)
  return words.join(' ') + '.'
}

function generateParagraph(startWithLorem: boolean): string {
  const sentenceCount = 3 + Math.floor(Math.random() * 4)
  const sentences: string[] = []
  for (let i = 0; i < sentenceCount; i++) {
    sentences.push(generateSentence(startWithLorem && i === 0))
  }
  return sentences.join(' ')
}

type GenMode = 'paragraphs' | 'sentences' | 'words'

export default function LoremIpsum() {
  const [mode, setMode] = useState<GenMode>('paragraphs')
  const [count, setCount] = useState(3)
  const [startWithLorem, setStartWithLorem] = useState(true)
  const [output, setOutput] = useState('')

  const generate = () => {
    let result = ''
    switch (mode) {
      case 'paragraphs':
        result = Array.from({ length: count }, (_, i) => generateParagraph(startWithLorem && i === 0)).join('\n\n')
        break
      case 'sentences':
        result = Array.from({ length: count }, (_, i) => generateSentence(startWithLorem && i === 0)).join(' ')
        break
      case 'words':
        result = Array.from({ length: count }, (_, i) => {
          if (startWithLorem && i === 0) return 'lorem'
          if (startWithLorem && i === 1) return 'ipsum'
          return generateWord()
        }).join(' ')
        if (startWithLorem) {
          // capitalize first
          result = 'Lorem' + result.slice(5)
        } else {
          result = result.charAt(0).toUpperCase() + result.slice(1)
        }
        break
    }
    setOutput(result)
  }

  const maxCount = mode === 'paragraphs' ? 50 : mode === 'sentences' ? 100 : 500

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-100 mb-1">Lorem Ipsum Generator</h2>
        <p className="text-sm text-gray-400">Generate placeholder text</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['paragraphs', 'sentences', 'words'] as GenMode[]).map(m => (
          <button
            key={m}
            onClick={() => { setMode(m); setCount(m === 'paragraphs' ? 3 : m === 'sentences' ? 5 : 30) }}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              mode === m ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {m.charAt(0).toUpperCase() + m.slice(1)}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1">
          <label className="text-sm font-medium text-gray-300 mb-1.5 block">Count: {count}</label>
          <input
            type="range"
            min={1}
            max={maxCount}
            value={count}
            onChange={(e) => setCount(parseInt(e.target.value))}
            className="w-full accent-teal-400"
          />
          <div className="flex justify-between text-xs text-gray-500">
            <span>1</span>
            <span>{maxCount}</span>
          </div>
        </div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={startWithLorem}
            onChange={(e) => setStartWithLorem(e.target.checked)}
            className="h-4 w-4 rounded border-gray-600 bg-gray-900 text-teal-400 focus:ring-teal-400/50"
          />
          <span className="text-sm text-gray-300">Start with "Lorem ipsum..."</span>
        </label>
      </div>

      <button
        onClick={generate}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 self-start"
      >
        Generate
      </button>

      {output && (
        <OutputPanel label="Generated Text" value={output} rows={12} />
      )}
    </div>
  )
}