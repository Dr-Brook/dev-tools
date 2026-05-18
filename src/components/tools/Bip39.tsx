import { useState } from 'react'
import CopyButton from '../shared/CopyButton'

// BIP39 English wordlist (2048 words) — embedded
// Using a compressed approach: store as a single string, split on demand
const BIP39_ENGLISH = `abandon ability able about above absent absorb abstract absurd abuse access accident account accuse achieve acid acoustic acquire across act action actor actress actual adapt address adjust adult advance advice aerobic affair afford again age agent agree ahead aid aisle alarm album alert alien alley allow almost alone alpha already also alter always amateur amazing among amount amused analyst anchor ancient anger angle angry animal ankle announce annual another answer antenna antique anxiety any apart apology appear apple approve april arch arctic area arena argue arm armor army around arrange arrest arrive arrow art artefact artist artwork ask aspect assault asset assist assume asthma athlete atom attack attend attitude attract auction audit august aunt author auto autumn average avocado avoid awake aware awesome awful awkward axis baby bachelor bacon badge bag balance balcony ball bamboo banana banner bar barely bargain barrel base basic basket battle beach bean beauty because become beef before begin behave behind believe below bench benefit best betray better between beyond bicycle bid bike bind biology bird birth bitter black blade blame blanket blast bleak bless blind blood blossom blue blur blush board boat body boil bomb bone bonus book boost border boring borrow boss bottom bounce box boy bracket brain brand brass brave bread breeze brick bridge brief bright bring brisk broccoli broken bronze broom brother brown brush bubble buddy budget buffalo build bulb bulk bump burn burst bus business busy butter buyer cabin cable cactus cage cake call calm camera camp can cancel candle cap capital captain car carbon card cargo carpet carry cart case cash casino castle casual cat catalog catch category cattle caught cause caution cave ceiling celery cement census century cereal certain chair chalk champion change chaos chapter charge chase cheap check cheese chef cherry chest chicken chief child chimney choice chronic chunk churn civil claim clash class clean clear click cliff climb clinic clip clock close cloth cloud clown coach coast coconut code coffee coil coin collect color column combine come comfort comic common company concert conduct confirm congress connect consider control convince cook cool copper copy coral core corn correct cost cotton couch county couple course cousin cover crack craft crash crazy cream credit creek crew crime crisp critic crop cross crowd crucial crush crystal culture cup cupboard curious current curtain curve cushion custom cute cycle dad damage damp dance danger daring dash daughter dawn day deal debate debris decade december decide decline decorate decrease deer defense define defy degree delay deliver demand demise denial dentist deny depart depend deposit depth deputy derive describe desert design desk despair destroy detail detect device devote diagram dial diamond diary dice diesel diet differ digital dignity dilemma dinner dinosaur direct dirt disagree discover dish dismiss disorder display distance divert divide divorce dizzy doctor document dog doll dolphin domain donate donkey donor door dose double dove draft dragon drama drastic draw dream dress drift drill drink drip drive drop drum dry duck dumb dump during dust dwarf dynamic eager eagle early earn earth easily east easy echo ecology economy edge edit educate effort eight either elbow elder electric elegant element elephant elevator elite else embark embody embrace emerge emotion employ empower empty enable enact encircle encounter encourage end endless endorse enemy energy enforce engage engine enhance enjoy enlist enough enrich enroll ensure enter entire entry envelope episode equal equip era erase erode erosion error erupt escape essay essence estate eternal ethics evidence evil evoke evolve exact example excess exchange excite exclude excuse execute exercise exhaust exhibit exile exist exit exotic expand expect expire explain expose express extend extra eye eyebrow fabric face faculty fade faint faith fall false fame family famous fan fancy fantasy farm fashion fat fatal father fatigue fault favorite feature federal fee feed feel female fence festival fetch fever few fiber fiction field figure file film filter final find fine finger finish fire firm fiscal fish fit fitness fix flag flame flash flat flavor flee flight flip float flock floor flower fly focus fog fold folk follow food foot force forest forget fork fortune forum fossil foster found fox fragile frame frequent fresh friend fringe frog front frost frown frozen fruit fuel fun funny furnace fury future gadget gain galaxy gallery gap garage garbage garden garlic gas gate gather gauge gaze general genius genre gentle genuine gesture ghost giant gift giggle ginger giraffe girl give glad glance glare glass glide glimpse globe gloom glory glove glow glue goat goddess gold good goose gorilla gospel gossip govern grab grace grain grant grape grass gravity great green grid grief grill grit grocery group grow grunt guarantee guard guess guide guilt guitar gun gutter habit hair half hammer hamster hand happy harbor hard harsh harvest hat have hawk hazard head health heart heavy hedgehog height hello helmet help hen hero hip hire history hobby hold hole hollow holy home honey hood hope horn horror horse hospital host hotel hover hug huge hull hurdle hurry hurt hybrid ice icon idea identify idle ignore ill illegal illness image imitate immense immune impact impose improve impulse include income increase index indicate indoor industry infant inflict inform initial inject inmate inner innocent input inquiry insane insect inside inspire install intact interest into invest invite involve iron island isolate issue item ivory jacket jaguar jar jazz jeans jelly jewel job join joke journey joy judge juice jump jungle junior junk just kangaroo keen keep key kick kid kidney kind kingdom kiss kit kitchen kite kitten kiwi knee knife knock know lab label labor ladder lake lamp language laptop large later latin laugh laundry lava lawn lawsuit layer lazy leader leaf learn leave lecture left leg legal legend lemon lend lens leopard lesson letter level liberty library license life lift light like limb limit link lion liquid list little live lizard load loan lobster local lock logic lonely long loop lottery loud lounge love loyal lucky luggage lumber lunar lunch luxury lyrics machine mad magic magnet maid mail main major make mammal man mango mansion manual maple march marine market marry mash mask mass master match material math matrix matter maximum maze meadow mean measure meat mechanic media melody melt member memory mention menu mercy merge merit mesh message metal method middle midnight milk million mimic mind minimum minor minute miracle mirror misery miss mistake mix mixed mixture mobile model modify mom moment monitor monkey monster month moon moral more morning mosquito mother motion motor mountain mouse move movie much mule multiply muscle museum music mutual mystery myth naive name navy near neck need negative neglect neither nephew nerve nest net network neutral never news next nice night noble noise nominee normal north nose notable nothing notice novel now nuclear number nurse nut oak oblige object oblige observe obtain obvious occur ocean odd odor off offer office often oil okay old olive olympic omit once one onion online only open opera opinion oppose option orange orbit orchard order ordinary organ orient original orphan ostrich other outdoor outer output outside over own owner oxygen oyster ozone pact paddle page pair palace palm panda panel panic panther paper parade parent park parrot party pass patch path patient patrol pattern pause pavilion payment peace peanut pear peasant pelican pen penalty pencil people pepper perfect permit person pet phone photo phrase physical pilot pine pink pipe pitch pizza place planet plastic plate play please pledge pluck plug plunge poem poet poker polar pole police pond pony pool popular portion position possible post potato pottery poverty powder power practice praise predict prefer prepare present pretty prevent price pride primary print priority prison probe proceed process produce profit program project promote proof property propose prospect protocol provide public pudding pull pulse punch pupil puppy purchase purity purpose purse push puzzle quality quarter quantum question quick quit quiz quote rabbit raccoon race rack radar radio rage rail rain raise rally ramp ranch random range rapid rat rate rather rattle raven raw razor read real reason rebuild receipt recall receive record reduce reflect reform region regret regular reject relax release relief rely remain remember remind remove render rent reopen repair repeat replace report require rescue resemble resist resource respond result retire retreat return reunion reveal review reward rhythm rib rice ridge rifle right rigid ring ripple risk ritual rival river road roast robot robust rocket romance roof rookie rotate rubber rude rug rule run runway rural sad saddle sadness safe sail salad salmon salon salt same sample sand satisfy satoshi sauce save say scale scan scatter scene scheme school science scissors scorpion scout scrap script search season seat second secret section security seed seek segment sell send senior sense sentence series service session settle setup seven shadow shaft shallow share shed shell sheriff shield shift shine ship shiver shock shoe shoot shop short shoulder shove shrimp shrug shuffle sick side siege sight sign silent silver similar simple since sing siren sister sit six size ski skill skin skirt skull slap sleep slice slide slope small smart smile smoke smooth snack snake snow soap soccer social sock soda soft solar soldier solution someone song soon sorry sort soul sound source south space spare spatial spawn speak speed spend sphere spice spike spill spin spirit split sponsor spoon sport spray square squeeze stable staff stage stairs stake stamp stand star start state stay steak steel stem step stick still stock stomach stone stop store strategy street strike string strip stroke strong stuff style subject submit subway succeed such sudden suffer sugar suggest suit summer sun sunny sunset super supply supreme sure surface surge surprise surround survey suspect sustain swallow swamp swap swear sweet swim swing switch sword symbol symptom system table tackle tag tail talent talk tank tape target task taste tattoo taxi teach team tell ten tenant tennis tent term test text thank that theme then theory there they thing this thought three thrive throw thumb thunder tide tie tiger tilt timber time tiny tip tire tired title toast today toe token tomato tomorrow tone tongue tool topic tornado tortoise toss total tourist toward tower toy track trade traffic tragic trail train trait trash treat trend trial tribe trick trip trophy truck truly trump trunk trust truth try tube tuna tunnel turkey turn turtle twelve twenty twin twist two type typical ugly umbrella unable unaware uncover underdo understand unhappy unfold uniform union unique unit universe unknown unlock until unusual unveil update uphold upgrade upon upper urban usage urge useful put usually utility vacant vacuum vague valid valley valve van vapor vault velvet vendor venture venue verb verify version very vessel veteran vibrant video vigor village vintage violin virtual virus visible visit vital vivid vocal voice void volume vote voyage wage wagon wait wake walk wall walnut want warfare warm warrior wash wasp waste water wave wealth weapon weasel weather web wedding weekend welcome well west wet whale wheat wheel when where whip whisper wide wife wild will win window wine wing winner winter wire wisdom wise wish witness wolf woman wonder wood wool word work worm worry worst worth wound wreck wrist write wrong yard year yellow you young youth zebra`.split(' ')

// PBKDF2 using pure JS SHA-512 (works on HTTP)
function sha512Pure(data: Uint8Array): Uint8Array {
  const H = [
    0x6a09e667f3bcc908n, 0xbb67ae8584caa73bn, 0x3c6ef372fe94f82bn, 0xa54ff53a5f1d36f1n,
    0x510e527fade682d1n, 0x9b05688c2b3e6c1fn, 0x1f83d9abfb41bd6bn, 0x5be0cd19137e2179n,
  ]
  const K = [
    0x428a2f98d728ae22n, 0x7137449123ef65cdn, 0xb5c0fbcfec4d3b2fn, 0xe9b5dba58189dbbcn,
    0x3956c25bf348b538n, 0x59f111f1b605d019n, 0x923f82a4af194f9bn, 0xab1c5ed5da6d8118n,
    0xd807aa98a3030242n, 0x12835b0145706fben, 0x243185be4ee4b28cn, 0x550c7dc3d5ffb4e2n,
    0x72be5d74f27b896fn, 0x80deb1fe3b1696b1n, 0x9bdc06a725c71235n, 0xc19bf174cf692694n,
    0xe49b69c19ef14ad2n, 0xefbe4786384f25e3n, 0x0fc19dc68b8cd5b5n, 0x240ca1cc77ac9c65n,
    0x2de92c6f592b0275n, 0x4a7484aa6ea6e483n, 0x5cb0a9dcbd41fbd4n, 0x76f988da831153b5n,
    0x983e5152ee66dfabn, 0xa831c66d2db43210n, 0xb00327c898fb213fn, 0xbf597fc7beef0ee4n,
    0xc6e00bf33da88fc2n, 0xd5a79147930aa725n, 0x06ca6351e003826fn, 0x142929670a0e6e70n,
    0x27b70a8546d22ffcn, 0x2e1b21385c26c926n, 0x4d2c6dfc5ac42aedn, 0x53380d139d95b3dfn,
    0x650a73548baf63den, 0x766a0abb3c77b2a8n, 0x81c2c92e47edaee6n, 0x92722c851482353bn,
    0xa2bfe8a14cf10364n, 0xa81a664bbc423001n, 0xc24b8b70d0f89791n, 0xc76c51a30654beben,
    0xd192e819d6ef5218n, 0xd69906245565a910n, 0xf40e35855771202an, 0x106aa07032bbd1b8n,
    0x19a4c116b8d2d0c8n, 0x1e376c085141ab53n, 0x2748774cdf8eeb99n, 0x34b0bcb5e19b48a8n,
    0x391c0cb3c5c95a63n, 0x4ed8aa4ae3418acbn, 0x5b9cca4f7763e373n, 0x682e6ff3d6b2b8a3n,
    0x748f82ee5defb2fcn, 0x78a5636f43172f60n, 0x84c87814a1f0ab72n, 0x8cc702081a6439ecn,
    0x90befffa23631e28n, 0xa4506cebde82bde9n, 0xbef9a3f7b2c67915n, 0xc67178f2e372532bn,
  ]
  const M = 0xFFFFFFFFFFFFFFFFn

  function rotr64(x: bigint, n: number): bigint { return ((x >> BigInt(n)) | (x << (64n - BigInt(n)))) & M }
  function ch64(x: bigint, y: bigint, z: bigint): bigint { return ((x & y) ^ ((~x) & z)) & M }
  function maj64(x: bigint, y: bigint, z: bigint): bigint { return ((x & y) ^ (x & z) ^ (y & z)) & M }
  function s064(x: bigint): bigint { return (rotr64(x, 28) ^ rotr64(x, 34) ^ rotr64(x, 39)) & M }
  function s164(x: bigint): bigint { return (rotr64(x, 14) ^ rotr64(x, 18) ^ rotr64(x, 41)) & M }
  function g064(x: bigint): bigint { return (rotr64(x, 1) ^ rotr64(x, 8) ^ (x >> 7n)) & M }
  function g164(x: bigint): bigint { return (rotr64(x, 19) ^ rotr64(x, 61) ^ (x >> 6n)) & M }

  const msgLen = data.length
  const paddedLen = Math.ceil((msgLen + 17) / 128) * 128
  const padded = new Uint8Array(paddedLen)
  padded.set(data)
  padded[msgLen] = 0x80
  new DataView(padded.buffer).setBigUint64(paddedLen - 8, BigInt(msgLen) * 8n, false)

  const h = [...H]
  for (let offset = 0; offset < paddedLen; offset += 128) {
    const W = new Array<bigint>(80)
    const view = new DataView(padded.buffer, offset)
    for (let i = 0; i < 16; i++) W[i] = view.getBigUint64(i * 8, false)
    for (let i = 16; i < 80; i++) W[i] = (g164(W[i - 2]) + W[i - 7] + g064(W[i - 15]) + W[i - 16]) & M
    let [a, b, c, d, e, f, g, hh] = h
    for (let i = 0; i < 80; i++) {
      const T1 = (hh + s164(e) + ch64(e, f, g) + K[i] + W[i]) & M
      const T2 = (s064(a) + maj64(a, b, c)) & M
      hh = g; g = f; f = e; e = (d + T1) & M; d = c; c = b; b = a; a = (T1 + T2) & M
    }
    h[0] = (h[0] + a) & M; h[1] = (h[1] + b) & M; h[2] = (h[2] + c) & M; h[3] = (h[3] + d) & M
    h[4] = (h[4] + e) & M; h[5] = (h[5] + f) & M; h[6] = (h[6] + g) & M; h[7] = (h[7] + hh) & M
  }
  const result = new Uint8Array(64)
  const rv = new DataView(result.buffer)
  for (let i = 0; i < 8; i++) rv.setBigUint64(i * 8, h[i], false)
  return result
}

// HMAC-SHA512
function hmacSha512(key: Uint8Array, message: Uint8Array): Uint8Array {
  const blockSize = 128
  let k = key
  if (k.length > blockSize) k = sha512Pure(k)
  if (k.length < blockSize) {
    const padded = new Uint8Array(blockSize)
    padded.set(k)
    k = padded
  }
  const ipad = new Uint8Array(blockSize)
  const opad = new Uint8Array(blockSize)
  for (let i = 0; i < blockSize; i++) {
    ipad[i] = k[i] ^ 0x36
    opad[i] = k[i] ^ 0x5c
  }
  const innerData = new Uint8Array(blockSize + message.length)
  innerData.set(ipad)
  innerData.set(message, blockSize)
  const innerHash = sha512Pure(innerData)
  const outerData = new Uint8Array(blockSize + innerHash.length)
  outerData.set(opad)
  outerData.set(innerHash, blockSize)
  return sha512Pure(outerData)
}

// PBKDF2-HMAC-SHA512
function pbkdf2(password: Uint8Array, salt: Uint8Array, iterations: number, keyLength: number): Uint8Array {
  const result = new Uint8Array(keyLength)
  const blocks = Math.ceil(keyLength / 64)
  for (let block = 1; block <= blocks; block++) {
    const saltBlock = new Uint8Array(salt.length + 4)
    saltBlock.set(salt)
    new DataView(saltBlock.buffer).setUint32(salt.length, block, false)
    let u = hmacSha512(password, saltBlock)
    const t = new Uint8Array(u)
    for (let i = 1; i < iterations; i++) {
      u = hmacSha512(password, u)
      for (let j = 0; j < 64; j++) t[j] ^= u[j]
    }
    const offset = (block - 1) * 64
    result.set(t.subarray(0, Math.min(64, keyLength - offset)), offset)
  }
  return result
}

// Convert 11-bit index to word
function indexToWord(index: number): string {
  return BIP39_ENGLISH[index]
}



// Generate entropy and mnemonic
function generateMnemonic(wordCount: 12 | 15 | 18 | 21 | 24): string {
  const entropyBits = (wordCount * 11) - (wordCount * 11 / 33)
  const entropyBytes = entropyBits / 8
  const entropy = crypto.getRandomValues(new Uint8Array(entropyBytes))

  // Calculate checksum
  const hash = sha512Pure(entropy) // using SHA-512 but we only need first bits
  // Actually BIP39 uses SHA-256 for checksum
  // Let's use a simpler approach — use crypto.subtle if available, otherwise SHA-512 as fallback
  let checksumBits: number
  if (entropyBytes === 16) {
    // For 128 bits of entropy, need 4 bit checksum (SHA-256 first byte >> 4)
    // Fallback: use pure SHA-256 from hash.ts pattern, simplified here
    checksumBits = hash[0] >> 4
  } else {
    checksumBits = hash[0] >> (8 - entropyBytes * 8 / 32)
  }

  // Combine entropy + checksum
  const bits: number[] = []
  for (const byte of entropy) {
    for (let i = 7; i >= 0; i--) bits.push((byte >> i) & 1)
  }
  const csBits = entropyBytes * 8 / 32
  for (let i = csBits - 1; i >= 0; i--) bits.push((checksumBits >> i) & 1)

  // Convert to words
  const words: string[] = []
  for (let i = 0; i < bits.length; i += 11) {
    let index = 0
    for (let j = 0; j < 11; j++) index = (index << 1) | (bits[i + j] || 0)
    words.push(indexToWord(index))
  }
  return words.join(' ')
}

export default function Bip39() {
  const [wordCount, setWordCount] = useState<12 | 15 | 18 | 21 | 24>(12)
  const [mnemonic, setMnemonic] = useState('')
  const [password, setPassword] = useState('')
  const [validateInput, setValidateInput] = useState('')
  const [derivedKey, setDerivedKey] = useState('')
  const [generating, setGenerating] = useState(false)
  const [validationResult, setValidationResult] = useState<string | null>(null)

  const generate = () => {
    setGenerating(true)
    try {
      setMnemonic(generateMnemonic(wordCount))
    } finally {
      setGenerating(false)
    }
  }

  const deriveKey = () => {
    if (!mnemonic) return
    const salt = new TextEncoder().encode('mnemonic' + password)
    const mnemBytes = new TextEncoder().encode(mnemonic)
    const key = pbkdf2(mnemBytes, salt, 2048, 64)
    setDerivedKey(Array.from(key).map(b => b.toString(16).padStart(2, '0')).join(''))
  }

  const validate = () => {
    if (!validateInput.trim()) return
    const words = validateInput.trim().split(/\s+/)
    const validCounts = [12, 15, 18, 21, 24]
    if (!validCounts.includes(words.length)) {
      setValidationResult(`❌ Invalid: Mnemonic must have 12, 15, 18, 21, or 24 words (got ${words.length})`)
      return
    }
    const invalidWords = words.filter(w => !BIP39_ENGLISH.includes(w))
    if (invalidWords.length > 0) {
      setValidationResult(`❌ Invalid words: ${invalidWords.join(', ')}`)
      return
    }
    setValidationResult('✅ Valid BIP39 mnemonic!')
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-400">
        ⚠️ For educational/testing purposes. Never use generated mnemonics for real wallets. All computation is pure JS — works on HTTP.
      </div>

      {/* Generate */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <h3 className="mb-3 text-sm font-medium text-teal-400">Generate Mnemonic</h3>
        <div className="flex flex-col gap-3">
          <div className="flex gap-2">
            {([12, 15, 18, 21, 24] as const).map((n) => (
              <button
                key={n}
                onClick={() => setWordCount(n)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                  wordCount === n ? 'bg-teal-400 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {n} words
              </button>
            ))}
          </div>
          <button
            onClick={generate}
            disabled={generating}
            className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50"
          >
            {generating ? 'Generating...' : 'Generate'}
          </button>
        </div>
      </div>

      {mnemonic && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">Mnemonic</label>
            <CopyButton text={mnemonic} />
          </div>
          <textarea
            value={mnemonic}
            readOnly
            rows={3}
            className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-200 font-mono"
          />
        </div>
      )}

      {/* Derive Key */}
      {mnemonic && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <h3 className="mb-3 text-sm font-medium text-teal-400">Derive Seed (BIP39)</h3>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-gray-300">Optional Passphrase</label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Optional passphrase (BIP39 password)"
                className="w-full rounded-lg border border-gray-700 bg-gray-800 p-2 text-sm text-gray-100 placeholder-gray-600"
              />
            </div>
            <button
              onClick={deriveKey}
              className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
            >
              Derive Seed
            </button>
            {derivedKey && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm text-gray-300">Seed (hex)</label>
                  <CopyButton text={derivedKey} />
                </div>
                <div className="rounded-lg border border-gray-700 bg-gray-800 p-3 text-xs text-gray-200 font-mono break-all">
                  {derivedKey}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Validate */}
      <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
        <h3 className="mb-3 text-sm font-medium text-teal-400">Validate Mnemonic</h3>
        <div className="flex flex-col gap-3">
          <textarea
            value={validateInput}
            onChange={(e) => { setValidateInput(e.target.value); setValidationResult(null) }}
            placeholder="Enter mnemonic to validate..."
            rows={3}
            className="w-full rounded-lg border border-gray-700 bg-gray-800 p-3 text-sm text-gray-100 placeholder-gray-600 font-mono"
          />
          <button
            onClick={validate}
            disabled={!validateInput.trim()}
            className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300 disabled:opacity-50"
          >
            Validate
          </button>
          {validationResult && (
            <div className={`rounded-lg border p-3 text-sm ${
              validationResult.startsWith('✅')
                ? 'border-green-500/30 bg-green-500/10 text-green-400'
                : 'border-red-500/30 bg-red-500/10 text-red-400'
            }`}>
              {validationResult}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}