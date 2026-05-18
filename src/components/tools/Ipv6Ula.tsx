import { useState } from 'react'
import CopyButton from '../shared/CopyButton'

// SHA-256 for RFC 4193 — use pure JS (works on HTTP)
function sha256Pure(data: Uint8Array): Uint8Array {
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ])
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ])
  function rotr(x: number, n: number): number { return ((x >>> n) | (x << (32 - n))) >>> 0 }
  function ch(x: number, y: number, z: number): number { return ((x & y) ^ (~x & z)) >>> 0 }
  function maj(x: number, y: number, z: number): number { return ((x & y) ^ (x & z) ^ (y & z)) >>> 0 }
  function sigma0(x: number): number { return (rotr(x, 2) ^ rotr(x, 13) ^ rotr(x, 22)) >>> 0 }
  function sigma1(x: number): number { return (rotr(x, 6) ^ rotr(x, 11) ^ rotr(x, 25)) >>> 0 }
  function gamma0(x: number): number { return (rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3)) >>> 0 }
  function gamma1(x: number): number { return (rotr(x, 17) ^ rotr(x, 19) ^ (x >>> 10)) >>> 0 }

  const msgLen = data.length
  const paddedLen = Math.ceil((msgLen + 9) / 64) * 64
  const padded = new Uint8Array(paddedLen)
  padded.set(data)
  padded[msgLen] = 0x80
  new DataView(padded.buffer).setUint32(paddedLen - 4, msgLen * 8, false)

  const h = new Uint32Array(H)
  for (let offset = 0; offset < paddedLen; offset += 64) {
    const W = new Uint32Array(64)
    const view = new DataView(padded.buffer, offset)
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(i * 4, false)
    for (let i = 16; i < 64; i++) W[i] = (gamma1(W[i - 2]) + W[i - 7] + gamma0(W[i - 15]) + W[i - 16]) >>> 0
    let [a, b, c, d, e, f, g, hh] = h
    for (let i = 0; i < 64; i++) {
      const T1 = (hh + sigma1(e) + ch(e, f, g) + K[i] + W[i]) >>> 0
      const T2 = (sigma0(a) + maj(a, b, c)) >>> 0
      hh = g; g = f; f = e; e = (d + T1) >>> 0; d = c; c = b; b = a; a = (T1 + T2) >>> 0
    }
    h[0] = (h[0] + a) >>> 0; h[1] = (h[1] + b) >>> 0; h[2] = (h[2] + c) >>> 0; h[3] = (h[3] + d) >>> 0
    h[4] = (h[4] + e) >>> 0; h[5] = (h[5] + f) >>> 0; h[6] = (h[6] + g) >>> 0; h[7] = (h[7] + hh) >>> 0
  }
  const result = new Uint8Array(32)
  const rv = new DataView(result.buffer)
  for (let i = 0; i < 8; i++) rv.setUint32(i * 4, h[i], false)
  return result
}

function generateUla64(subnetId: string | null): string {
  // RFC 4193: fd00::/8 + 40 random bits from SHA-256(timestamp + random)
  const timestamp = Date.now().toString()
  const random = crypto.getRandomValues(new Uint8Array(8))
  const input = new TextEncoder().encode(timestamp)
  const combined = new Uint8Array(input.length + random.length)
  combined.set(input)
  combined.set(random, input.length)
  const hash = sha256Pure(combined)

  // Take first 40 bits of hash for the Global ID (bytes 0-4, with bit 7 of byte 0 set to 1 for L)
  const gid = Array.from(hash.slice(0, 5))
  gid[0] = (gid[0] & 0xfe) | 0x01  // Set L bit

  // Subnet ID: 16 bits
  let subnet: number
  if (subnetId) {
    subnet = parseInt(subnetId, 10)
    if (isNaN(subnet) || subnet < 0 || subnet > 0xffff) subnet = 0
  } else {
    subnet = (hash[5] << 8) | hash[6]
  }

  // Format: fd gid0:gid1gid2:gid3gid4:subnet
  const toHex = (n: number) => n.toString(16).padStart(2, '0')
  return `fd${toHex(gid[0])}:${toHex(gid[1])}${toHex(gid[2])}:${toHex(gid[3])}${toHex(gid[4])}:${subnet.toString(16).padStart(4, '0')}::/48`
}

export default function Ipv6Ula() {
  const [subnetId, setSubnetId] = useState('')
  const [generated, setGenerated] = useState('')

  const generate = () => {
    setGenerated(generateUla64(subnetId || null))
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-400">
        RFC 4193 unique local addresses. Generated entirely client-side using pure JS SHA-256 — works on HTTP.
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-300">Subnet ID (0-65535, optional)</label>
        <input
          type="text"
          value={subnetId}
          onChange={(e) => setSubnetId(e.target.value)}
          placeholder="Leave empty for random"
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-100 placeholder-gray-600 focus:ring-2 focus:ring-teal-400/50"
        />
      </div>

      <button
        onClick={generate}
        className="rounded-lg bg-teal-400 px-4 py-2 text-sm font-medium text-gray-950 hover:bg-teal-300"
      >
        Generate ULA /48 Prefix
      </button>

      {generated && (
        <div className="rounded-lg border border-gray-700 bg-gray-900 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-300">Generated Prefix</span>
            <CopyButton text={generated} />
          </div>
          <div className="rounded-lg border border-gray-700 bg-gray-800 p-3 text-sm text-teal-400 font-mono break-all">
            {generated}
          </div>
          <div className="mt-3 text-xs text-gray-500">
            <p>• Prefix: fd00::/8 + 40-bit Global ID + 16-bit Subnet ID</p>
            <p>• Global ID derived from SHA-256 hash (RFC 4193 Appendix A)</p>
            <p>• Valid for local network use, not routable on the public internet</p>
          </div>
        </div>
      )}
    </div>
  )
}