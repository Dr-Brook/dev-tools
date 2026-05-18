// Hash implementations — works on HTTP (non-secure contexts)
// Pure JS for SHA-256/224/512/384/1; crypto-js fallback for MD5, SHA-3, RIPEMD-160

import CryptoJS from 'crypto-js'

function uint8ToHex(buf: Uint8Array): string {
  return Array.from(buf).map((b) => b.toString(16).padStart(2, '0')).join('')
}

// ─── Pure JS SHA-256 ───
function sha256Pure(msg: string): Uint8Array {
  const data = new TextEncoder().encode(msg)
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

  for (let offset = 0; offset < paddedLen; offset += 64) {
    const W = new Uint32Array(64)
    const view = new DataView(padded.buffer, offset)
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(i * 4, false)
    for (let i = 16; i < 64; i++) W[i] = (gamma1(W[i - 2]) + W[i - 7] + gamma0(W[i - 15]) + W[i - 16]) >>> 0
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const T1 = (h + sigma1(e) + ch(e, f, g) + K[i] + W[i]) >>> 0
      const T2 = (sigma0(a) + maj(a, b, c)) >>> 0
      h = g; g = f; f = e; e = (d + T1) >>> 0; d = c; c = b; b = a; a = (T1 + T2) >>> 0
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0
  }
  const result = new Uint8Array(32)
  const rv = new DataView(result.buffer)
  for (let i = 0; i < 8; i++) rv.setUint32(i * 4, H[i], false)
  return result
}

// ─── Pure JS SHA-224 ───
function sha224Pure(msg: string): Uint8Array {
  const data = new TextEncoder().encode(msg)
  const H = new Uint32Array([
    0xc1059e8b, 0x367cd507, 0x3070dd17, 0xf70e5939,
    0xffc00b31, 0x68581511, 0x64f98fa7, 0xbefa4fa4,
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

  for (let offset = 0; offset < paddedLen; offset += 64) {
    const W = new Uint32Array(64)
    const view = new DataView(padded.buffer, offset)
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(i * 4, false)
    for (let i = 16; i < 64; i++) W[i] = (gamma1(W[i - 2]) + W[i - 7] + gamma0(W[i - 15]) + W[i - 16]) >>> 0
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const T1 = (h + sigma1(e) + ch(e, f, g) + K[i] + W[i]) >>> 0
      const T2 = (sigma0(a) + maj(a, b, c)) >>> 0
      h = g; g = f; f = e; e = (d + T1) >>> 0; d = c; c = b; b = a; a = (T1 + T2) >>> 0
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0
  }
  const result = new Uint8Array(28)
  const rv = new DataView(result.buffer)
  for (let i = 0; i < 7; i++) rv.setUint32(i * 4, H[i], false)
  return result
}

// ─── Pure JS SHA-512 ───
function sha512Pure(msg: string): Uint8Array {
  const data = new TextEncoder().encode(msg)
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

  for (let offset = 0; offset < paddedLen; offset += 128) {
    const W = new Array<bigint>(80)
    const view = new DataView(padded.buffer, offset)
    for (let i = 0; i < 16; i++) W[i] = view.getBigUint64(i * 8, false)
    for (let i = 16; i < 80; i++) W[i] = (g164(W[i - 2]) + W[i - 7] + g064(W[i - 15]) + W[i - 16]) & M
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 80; i++) {
      const T1 = (h + s164(e) + ch64(e, f, g) + K[i] + W[i]) & M
      const T2 = (s064(a) + maj64(a, b, c)) & M
      h = g; g = f; f = e; e = (d + T1) & M; d = c; c = b; b = a; a = (T1 + T2) & M
    }
    H[0] = (H[0] + a) & M; H[1] = (H[1] + b) & M; H[2] = (H[2] + c) & M; H[3] = (H[3] + d) & M
    H[4] = (H[4] + e) & M; H[5] = (H[5] + f) & M; H[6] = (H[6] + g) & M; H[7] = (H[7] + h) & M
  }
  const result = new Uint8Array(64)
  const rv = new DataView(result.buffer)
  for (let i = 0; i < 8; i++) rv.setBigUint64(i * 8, H[i], false)
  return result
}

// ─── Pure JS SHA-384 ───
function sha384Pure(msg: string): Uint8Array {
  const data = new TextEncoder().encode(msg)
  const H = [
    0xcbbb9d5dc1059ed8n, 0x629a292a367cd507n, 0x9159015a3070dd17n, 0x152fecd8f70e5939n,
    0x67332667ffc00b31n, 0x8eb44a8768581511n, 0xdb0c2e0d64f98fa7n, 0x47b5481dbefa4fa4n,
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

  for (let offset = 0; offset < paddedLen; offset += 128) {
    const W = new Array<bigint>(80)
    const view = new DataView(padded.buffer, offset)
    for (let i = 0; i < 16; i++) W[i] = view.getBigUint64(i * 8, false)
    for (let i = 16; i < 80; i++) W[i] = (g164(W[i - 2]) + W[i - 7] + g064(W[i - 15]) + W[i - 16]) & M
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 80; i++) {
      const T1 = (h + s164(e) + ch64(e, f, g) + K[i] + W[i]) & M
      const T2 = (s064(a) + maj64(a, b, c)) & M
      h = g; g = f; f = e; e = (d + T1) & M; d = c; c = b; b = a; a = (T1 + T2) & M
    }
    H[0] = (H[0] + a) & M; H[1] = (H[1] + b) & M; H[2] = (H[2] + c) & M; H[3] = (H[3] + d) & M
    H[4] = (H[4] + e) & M; H[5] = (H[5] + f) & M; H[6] = (H[6] + g) & M; H[7] = (H[7] + h) & M
  }
  const result = new Uint8Array(48)
  const rv = new DataView(result.buffer)
  for (let i = 0; i < 6; i++) rv.setBigUint64(i * 8, H[i], false)
  return result
}

// ─── Pure JS SHA-1 ───
function sha1Pure(msg: string): Uint8Array {
  const data = new TextEncoder().encode(msg)
  let h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE, h3 = 0x10325476, h4 = 0xC3D2E1F0
  const msgLen = data.length
  const paddedLen = Math.ceil((msgLen + 9) / 64) * 64
  const padded = new Uint8Array(paddedLen)
  padded.set(data)
  padded[msgLen] = 0x80
  new DataView(padded.buffer).setUint32(paddedLen - 4, msgLen * 8, false)
  function rotr32(x: number, n: number): number { return ((x >>> n) | (x << (32 - n))) >>> 0 }

  for (let offset = 0; offset < paddedLen; offset += 64) {
    const W = new Uint32Array(80)
    const view = new DataView(padded.buffer, offset)
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(i * 4, false)
    for (let i = 16; i < 80; i++) W[i] = rotr32(W[i-3] ^ W[i-8] ^ W[i-14] ^ W[i-16], 1)
    let a = h0, b = h1, c = h2, d = h3, e = h4
    for (let i = 0; i < 80; i++) {
      let f: number, k: number
      if (i < 20)      { f = ((b & c) | (~b & d)) >>> 0; k = 0x5A827999 }
      else if (i < 40) { f = (b ^ c ^ d) >>> 0; k = 0x6ED9EBA1 }
      else if (i < 60) { f = ((b & c) | (b & d) | (c & d)) >>> 0; k = 0x8F1BBCDC }
      else              { f = (b ^ c ^ d) >>> 0; k = 0xCA62C1D6 }
      const temp = ((rotr32(a, 5) + f + e + k + W[i]) & 0xFFFFFFFF) >>> 0
      e = d; d = c; c = rotr32(b, 30); b = a; a = temp
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0
    h3 = (h3 + d) >>> 0; h4 = (h4 + e) >>> 0
  }
  const result = new Uint8Array(20)
  const rv = new DataView(result.buffer)
  rv.setUint32(0, h0, false); rv.setUint32(4, h1, false)
  rv.setUint32(8, h2, false); rv.setUint32(12, h3, false)
  rv.setUint32(16, h4, false)
  return result
}

// ─── Crypto-JS based algorithms (works everywhere, no crypto.subtle needed) ───
function cryptoJSToHex(wordArray: CryptoJS.lib.WordArray): string {
  return wordArray.toString(CryptoJS.enc.Hex)
}

// MD5 — always via crypto-js
export function md5(text: string): string {
  return cryptoJSToHex(CryptoJS.MD5(text))
}

// SHA-3 (Keccak) — via crypto-js
export function sha3(text: string, bits: 256 | 384 | 512 = 256): string {
  switch (bits) {
    case 256: return cryptoJSToHex(CryptoJS.SHA3(text, { outputLength: 256 }))
    case 384: return cryptoJSToHex(CryptoJS.SHA3(text, { outputLength: 384 }))
    case 512: return cryptoJSToHex(CryptoJS.SHA3(text, { outputLength: 512 }))
  }
}

// RIPEMD-160 — via crypto-js
export function ripemd160(text: string): string {
  return cryptoJSToHex(CryptoJS.RIPEMD160(text))
}

// ─── Exports with crypto.subtle optimization when available ───
const hasSubtleCrypto = typeof crypto !== 'undefined' && typeof crypto.subtle !== 'undefined'

export async function sha256(text: string): Promise<string> {
  if (hasSubtleCrypto) {
    const data = new TextEncoder().encode(text)
    const hash = await crypto.subtle.digest('SHA-256', data)
    return uint8ToHex(new Uint8Array(hash))
  }
  return uint8ToHex(sha256Pure(text))
}

export async function sha512(text: string): Promise<string> {
  if (hasSubtleCrypto) {
    const data = new TextEncoder().encode(text)
    const hash = await crypto.subtle.digest('SHA-512', data)
    return uint8ToHex(new Uint8Array(hash))
  }
  return uint8ToHex(sha512Pure(text))
}

export async function sha1(text: string): Promise<string> {
  if (hasSubtleCrypto) {
    try {
      const data = new TextEncoder().encode(text)
      const hash = await crypto.subtle.digest('SHA-1', data)
      return uint8ToHex(new Uint8Array(hash))
    } catch { /* SHA-1 may be blocked */ }
  }
  return uint8ToHex(sha1Pure(text))
}

export async function sha224(text: string): Promise<string> {
  if (hasSubtleCrypto) {
    try {
      const data = new TextEncoder().encode(text)
      const hash = await crypto.subtle.digest('SHA-224', data)
      return uint8ToHex(new Uint8Array(hash))
    } catch { /* not available in all browsers */ }
  }
  return uint8ToHex(sha224Pure(text))
}

export async function sha384(text: string): Promise<string> {
  if (hasSubtleCrypto) {
    try {
      const data = new TextEncoder().encode(text)
      const hash = await crypto.subtle.digest('SHA-384', data)
      return uint8ToHex(new Uint8Array(hash))
    } catch { /* not available in all browsers */ }
  }
  return uint8ToHex(sha384Pure(text))
}