import { useState, useMemo } from 'react'
import CopyButton from '../shared/CopyButton'

// Emoji database organized by category
const EMOJI_DB: Record<string, { emoji: string; name: string; code: string }[]> = {
  'Smileys': [
    { emoji: '😀', name: 'Grinning', code: 'U+1F600' },
    { emoji: '😃', name: 'Smiling Eyes', code: 'U+1F603' },
    { emoji: '😄', name: 'Grinning Eyes', code: 'U+1F604' },
    { emoji: '😁', name: 'Beaming', code: 'U+1F601' },
    { emoji: '😆', name: 'Laughing', code: 'U+1F606' },
    { emoji: '😅', name: 'Sweat Smile', code: 'U+1F605' },
    { emoji: '🤣', name: 'Rolling Laughing', code: 'U+1F923' },
    { emoji: '😂', name: 'Joy', code: 'U+1F602' },
    { emoji: '🙂', name: 'Slight Smile', code: 'U+1F642' },
    { emoji: '😉', name: 'Wink', code: 'U+1F609' },
    { emoji: '😊', name: 'Blush', code: 'U+1F60A' },
    { emoji: '😇', name: 'Halo', code: 'U+1F607' },
    { emoji: '🥰', name: 'Hearts', code: 'U+1F970' },
    { emoji: '😍', name: 'Heart Eyes', code: 'U+1F60D' },
    { emoji: '🤩', name: 'Star-Struck', code: 'U+1F929' },
    { emoji: '😘', name: 'Kiss', code: 'U+1F618' },
    { emoji: '😎', name: 'Cool', code: 'U+1F60E' },
    { emoji: '🤔', name: 'Thinking', code: 'U+1F914' },
    { emoji: '🤗', name: 'Hugging', code: 'U+1F917' },
    { emoji: '🤯', name: 'Mind Blown', code: 'U+1F92F' },
    { emoji: '😱', name: 'Screaming', code: 'U+1F631' },
    { emoji: '😨', name: 'Fearful', code: 'U+1F628' },
    { emoji: '😰', name: 'Anxious', code: 'U+1F630' },
    { emoji: '😥', name: 'Sad Relief', code: 'U+1F625' },
    { emoji: '😢', name: 'Crying', code: 'U+1F622' },
    { emoji: '😭', name: 'Loudly Crying', code: 'U+1F62D' },
    { emoji: '😤', name: 'Huffing', code: 'U+1F624' },
    { emoji: '😠', name: 'Angry', code: 'U+1F620' },
    { emoji: '🤬', name: 'Cursing', code: 'U+1F92C' },
    { emoji: '💀', name: 'Skull', code: 'U+1F480' },
    { emoji: '🤡', name: 'Clown', code: 'U+1F921' },
    { emoji: '👻', name: 'Ghost', code: 'U+1F47B' },
    { emoji: '👽', name: 'Alien', code: 'U+1F47D' },
    { emoji: '🤖', name: 'Robot', code: 'U+1F916' },
    { emoji: '💩', name: 'Poop', code: 'U+1F4A9' },
  ],
  'Gestures': [
    { emoji: '👍', name: 'Thumbs Up', code: 'U+1F44D' },
    { emoji: '👎', name: 'Thumbs Down', code: 'U+1F44E' },
    { emoji: '👌', name: 'OK', code: 'U+1F44C' },
    { emoji: '✌️', name: 'Peace', code: 'U+270C' },
    { emoji: '🤞', name: 'Crossed Fingers', code: 'U+1F91E' },
    { emoji: '🤟', name: 'Love You', code: 'U+1F91F' },
    { emoji: '🤘', name: 'Rock On', code: 'U+1F918' },
    { emoji: '🤙', name: 'Call Me', code: 'U+1F919' },
    { emoji: '👋', name: 'Wave', code: 'U+1F44B' },
    { emoji: '🤚', name: 'Raised Back', code: 'U+1F91A' },
    { emoji: '✋', name: 'Stop', code: 'U+270B' },
    { emoji: '🖐️', name: 'Spread', code: 'U+1F590' },
    { emoji: '👏', name: 'Clap', code: 'U+1F44F' },
    { emoji: '🙌', name: 'Raising Hands', code: 'U+1F64C' },
    { emoji: '🤝', name: 'Handshake', code: 'U+1F91D' },
    { emoji: '🙏', name: 'Folded Hands', code: 'U+1F64F' },
    { emoji: '✍️', name: 'Writing', code: 'U+270D' },
    { emoji: '💪', name: 'Flexed Bicep', code: 'U+1F4AA' },
    { emoji: '🦾', name: 'Mechanical Arm', code: 'U+1F9BE' },
    { emoji: '🤳', name: 'Selfie', code: 'U+1F933' },
  ],
  'Hearts': [
    { emoji: '❤️', name: 'Red Heart', code: 'U+2764' },
    { emoji: '🧡', name: 'Orange Heart', code: 'U+1F9E0' },
    { emoji: '💛', name: 'Yellow Heart', code: 'U+1F49B' },
    { emoji: '💚', name: 'Green Heart', code: 'U+1F49C' },
    { emoji: '💙', name: 'Blue Heart', code: 'U+1F499' },
    { emoji: '💜', name: 'Purple Heart', code: 'U+1F49A' },
    { emoji: '🖤', name: 'Black Heart', code: 'U+1F5A4' },
    { emoji: '🤍', name: 'White Heart', code: 'U+1F90D' },
    { emoji: '🤎', name: 'Brown Heart', code: 'U+1F90E' },
    { emoji: '💔', name: 'Broken Heart', code: 'U+1F494' },
    { emoji: '❣️', name: 'Exclamation Heart', code: 'U+2763' },
    { emoji: '💕', name: 'Two Hearts', code: 'U+1F495' },
    { emoji: '💞', name: 'Revolving Hearts', code: 'U+1F49E' },
    { emoji: '💓', name: 'Beating Heart', code: 'U+1F493' },
    { emoji: '💗', name: 'Growing Heart', code: 'U+1F497' },
    { emoji: '💖', name: 'Sparkling Heart', code: 'U+1F496' },
    { emoji: '💘', name: 'Cupid Heart', code: 'U+1F498' },
    { emoji: '💝', name: 'Gift Heart', code: 'U+1F49D' },
  ],
  'Objects': [
    { emoji: '💻', name: 'Laptop', code: 'U+1F4BB' },
    { emoji: '🖥️', name: 'Desktop', code: 'U+1F5A5' },
    { emoji: '📱', name: 'Phone', code: 'U+1F4F1' },
    { emoji: '⌨️', name: 'Keyboard', code: 'U+2328' },
    { emoji: '🖱️', name: 'Mouse', code: 'U+1F5B1' },
    { emoji: '🔑', name: 'Key', code: 'U+1F511' },
    { emoji: '🔒', name: 'Lock', code: 'U+1F512' },
    { emoji: '🔓', name: 'Unlock', code: 'U+1F513' },
    { emoji: '🔧', name: 'Wrench', code: 'U+1F527' },
    { emoji: '🔨', name: 'Hammer', code: 'U+1F528' },
    { emoji: '⚙️', name: 'Gear', code: 'U+2699' },
    { emoji: '📚', name: 'Books', code: 'U+1F4DA' },
    { emoji: '📝', name: 'Memo', code: 'U+1F4DD' },
    { emoji: '📁', name: 'Folder', code: 'U+1F4C1' },
    { emoji: '💾', name: 'Floppy', code: 'U+1F4BE' },
    { emoji: '🔋', name: 'Battery', code: 'U+1F50B' },
    { emoji: '💡', name: 'Light Bulb', code: 'U+1F4A1' },
    { emoji: '🔔', name: 'Bell', code: 'U+1F514' },
    { emoji: '📌', name: 'Pin', code: 'U+1F4CC' },
    { emoji: '🎯', name: 'Bullseye', code: 'U+1F3AF' },
  ],
  'Arrows': [
    { emoji: '⬆️', name: 'Up', code: 'U+2B06' },
    { emoji: '↗️', name: 'Up-Right', code: 'U+2197' },
    { emoji: '➡️', name: 'Right', code: 'U+27A1' },
    { emoji: '↘️', name: 'Down-Right', code: 'U+2198' },
    { emoji: '⬇️', name: 'Down', code: 'U+2B07' },
    { emoji: '↙️', name: 'Down-Left', code: 'U+2199' },
    { emoji: '⬅️', name: 'Left', code: 'U+2B05' },
    { emoji: '↖️', name: 'Up-Left', code: 'U+2196' },
    { emoji: '↕️', name: 'Up-Down', code: 'U+2195' },
    { emoji: '↔️', name: 'Left-Right', code: 'U+2194' },
    { emoji: '🔄', name: 'Counterclockwise', code: 'U+1F504' },
    { emoji: '↩️', name: 'Left Return', code: 'U+21A9' },
    { emoji: '↪️', name: 'Right Return', code: 'U+21AA' },
    { emoji: '🔀', name: 'Shuffle', code: 'U+1F500' },
  ],
  'Symbols': [
    { emoji: '✅', name: 'Check', code: 'U+2705' },
    { emoji: '❌', name: 'Cross Mark', code: 'U+274C' },
    { emoji: '⚠️', name: 'Warning', code: 'U+26A0' },
    { emoji: '🚫', name: 'Prohibited', code: 'U+1F6AB' },
    { emoji: '♻️', name: 'Recycle', code: 'U+267B' },
    { emoji: '🔥', name: 'Fire', code: 'U+1F525' },
    { emoji: '⭐', name: 'Star', code: 'U+2B50' },
    { emoji: '🌟', name: 'Glowing Star', code: 'U+1F31F' },
    { emoji: '💫', name: 'Dizzy', code: 'U+1F4AB' },
    { emoji: '⚡', name: 'Lightning', code: 'U+26A1' },
    { emoji: '💎', name: 'Gem', code: 'U+1F48E' },
    { emoji: '🏆', name: 'Trophy', code: 'U+1F3C6' },
    { emoji: '🚀', name: 'Rocket', code: 'U+1F680' },
    { emoji: '✨', name: 'Sparkles', code: 'U+2728' },
    { emoji: '🎉', name: 'Party', code: 'U+1F389' },
    { emoji: '🎊', name: 'Confetti', code: 'U+1F38A' },
    { emoji: '💯', name: 'Hundred', code: 'U+1F4AF' },
    { emoji: '🔝', name: 'Top', code: 'U+1F51D' },
    { emoji: '🆗', name: 'OK', code: 'U+1F197' },
    { emoji: '🆕', name: 'New', code: 'U+1F195' },
    { emoji: '🆓', name: 'Free', code: 'U+1F193' },
    { emoji: '🛑', name: 'Stop', code: 'U+1F6D1' },
    { emoji: '♾️', name: 'Infinity', code: 'U+267E' },
    { emoji: '🧩', name: 'Puzzle', code: 'U+1F9E9' },
  ],
}

const CATEGORIES = Object.keys(EMOJI_DB)

export default function EmojiPicker() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<{ emoji: string; name: string; code: string } | null>(null)
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0])

  const filtered = useMemo(() => {
    if (!search) return EMOJI_DB[activeCategory] ?? []
    const s = search.toLowerCase()
    const results: typeof EMOJI_DB[string] = []
    for (const cats of Object.values(EMOJI_DB)) {
      for (const e of cats) {
        if (e.name.toLowerCase().includes(s) || e.emoji === s) {
          results.push(e)
        }
      }
    }
    return results
  }, [search, activeCategory])

  return (
    <div className="flex flex-col gap-4">
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search emojis..."
        className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
      />

      {!search && (
        <div className="flex gap-1 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                activeCategory === cat ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-8 gap-1 max-h-80 overflow-y-auto">
        {filtered.map((e) => (
          <button
            key={e.code}
            onClick={() => setSelected(e)}
            className="flex items-center justify-center rounded-lg border border-gray-700 bg-gray-800 p-2 text-2xl hover:bg-gray-700 transition-colors"
            title={`${e.name} (${e.code})`}
          >
            {e.emoji}
          </button>
        ))}
      </div>

      {selected && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-center gap-4">
            <span className="text-6xl">{selected.emoji}</span>
            <div className="flex flex-col gap-1">
              <span className="text-lg font-medium text-gray-200">{selected.name}</span>
              <span className="text-sm text-gray-400 font-mono">{selected.code}</span>
              <div className="flex gap-2 mt-1">
                <CopyButton text={selected.emoji} />
                <CopyButton text={selected.code} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}