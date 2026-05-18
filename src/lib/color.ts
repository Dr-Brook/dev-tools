export interface RGB {
  r: number
  g: number
  b: number
}

export interface HSL {
  h: number
  s: number
  l: number
}

export function hexToRgb(hex: string): RGB | null {
  const clean = hex.replace(/^#/, '')
  if (clean.length !== 6 && clean.length !== 3) return null
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean
  const num = parseInt(full, 16)
  if (isNaN(num)) return null
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  }
}

export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0')
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`
}

export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0
  let s = 0

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6
        break
      case g:
        h = ((b - r) / d + 2) / 6
        break
      case b:
        h = ((r - g) / d + 4) / 6
        break
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360
  const s = hsl.s / 100
  const l = hsl.l / 100

  if (s === 0) {
    const v = Math.round(l * 255)
    return { r: v, g: v, b: v }
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t
    if (tt < 0) tt += 1
    if (tt > 1) tt -= 1
    if (tt < 1 / 6) return p + (q - p) * 6 * tt
    if (tt < 1 / 2) return q
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6
    return p
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q

  return {
    r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  }
}

export function parseColor(input: string): { rgb: RGB; hex: string; hsl: HSL } | null {
  const trimmed = input.trim()

  // HEX
  const hexMatch = trimmed.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/)
  if (hexMatch) {
    const rgb = hexToRgb(hexMatch[1])
    if (!rgb) return null
    return { rgb, hex: rgbToHex(rgb), hsl: rgbToHsl(rgb) }
  }

  // RGB
  const rgbMatch = trimmed.match(/^rgb\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i)
  if (rgbMatch) {
    const rgb = {
      r: Math.min(255, parseInt(rgbMatch[1])),
      g: Math.min(255, parseInt(rgbMatch[2])),
      b: Math.min(255, parseInt(rgbMatch[3])),
    }
    return { rgb, hex: rgbToHex(rgb), hsl: rgbToHsl(rgb) }
  }

  // HSL
  const hslMatch = trimmed.match(/^hsl\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})%?\s*,\s*(\d{1,3})%?\s*\)$/i)
  if (hslMatch) {
    const hsl = {
      h: parseInt(hslMatch[1]) % 360,
      s: Math.min(100, parseInt(hslMatch[2])),
      l: Math.min(100, parseInt(hslMatch[3])),
    }
    const rgb = hslToRgb(hsl)
    return { rgb, hex: rgbToHex(rgb), hsl }
  }

  return null
}

// Tailwind color mapping
const TAILWIND_COLORS: Record<string, string> = {
  slate50: '#f8fafc', slate100: '#f1f5f9', slate200: '#e2e8f0', slate300: '#cbd5e1',
  slate400: '#94a3b8', slate500: '#64748b', slate600: '#475569', slate700: '#334155',
  slate800: '#1e293b', slate900: '#0f172a', slate950: '#020617',
  gray50: '#f9fafb', gray100: '#f3f4f6', gray200: '#e5e7eb', gray300: '#d1d5db',
  gray400: '#9ca3af', gray500: '#6b7280', gray600: '#4b5563', gray700: '#374151',
  gray800: '#1f2937', gray900: '#111827', gray950: '#030712',
  zinc50: '#fafafa', zinc100: '#f4f4f5', zinc200: '#e4e4e7', zinc300: '#d4d4d8',
  zinc400: '#a1a1aa', zinc500: '#71717a', zinc600: '#52525b', zinc700: '#3f3f46',
  zinc800: '#27272a', zinc900: '#18181b', zinc950: '#09090b',
  red50: '#fef2f2', red100: '#fee2e2', red200: '#fecaca', red300: '#fca5a5',
  red400: '#f87171', red500: '#ef4444', red600: '#dc2626', red700: '#b91c1c',
  red800: '#991b1b', red900: '#7f1d1d', red950: '#450a0a',
  orange50: '#fff7ed', orange100: '#ffedd5', orange200: '#fed7aa', orange300: '#fdba74',
  orange400: '#fb923c', orange500: '#f97316', orange600: '#ea580c', orange700: '#c2410c',
  orange800: '#9a3412', orange900: '#7c2d12', orange950: '#431407',
  yellow50: '#fefce8', yellow100: '#fef9c3', yellow200: '#fef08a', yellow300: '#fde047',
  yellow400: '#facc15', yellow500: '#eab308', yellow600: '#ca8a04', yellow700: '#a16207',
  yellow800: '#854d0e', yellow900: '#713f12', yellow950: '#422006',
  green50: '#f0fdf4', green100: '#dcfce7', green200: '#bbf7d0', green300: '#86efac',
  green400: '#4ade80', green500: '#22c55e', green600: '#16a34a', green700: '#15803d',
  green800: '#166534', green900: '#14532d', green950: '#052e16',
  teal50: '#f0fdfa', teal100: '#ccfbf1', teal200: '#99f6e4', teal300: '#5eead4',
  teal400: '#2dd4bf', teal500: '#14b8a6', teal600: '#0d9488', teal700: '#0f766e',
  teal800: '#115e59', teal900: '#134e4a', teal950: '#042f2e',
  blue50: '#eff6ff', blue100: '#dbeafe', blue200: '#bfdbfe', blue300: '#93c5fd',
  blue400: '#60a5fa', blue500: '#3b82f6', blue600: '#2563eb', blue700: '#1d4ed8',
  blue800: '#1e40af', blue900: '#1e3a8a', blue950: '#172554',
  indigo50: '#eef2ff', indigo100: '#e0e7ff', indigo200: '#c7d2fe', indigo300: '#a5b4fc',
  indigo400: '#818cf8', indigo500: '#6366f1', indigo600: '#4f46e5', indigo700: '#4338ca',
  indigo800: '#3730a3', indigo900: '#312e81', indigo950: '#1e1b4b',
  purple50: '#faf5ff', purple100: '#f3e8ff', purple200: '#e9d5ff', purple300: '#d8b4fe',
  purple400: '#c084fc', purple500: '#a855f7', purple600: '#9333ea', purple700: '#7e22ce',
  purple800: '#6b21a8', purple900: '#581c87', purple950: '#3b0764',
  pink50: '#fdf2f8', pink100: '#fce7f3', pink200: '#fbcfe8', pink300: '#f9a8d4',
  pink400: '#f472b6', pink500: '#ec4899', pink600: '#db2777', pink700: '#be185d',
  pink800: '#9d174d', pink900: '#831843', pink950: '#500724',
}

export function nearestTailwindColor(hex: string): { name: string; hex: string } | null {
  const parsed = hexToRgb(hex)
  if (!parsed) return null

  let minDist = Infinity
  let nearest = ''

  for (const [name, colorHex] of Object.entries(TAILWIND_COLORS)) {
    const c = hexToRgb(colorHex)
    if (!c) continue
    const dist = Math.sqrt(
      (parsed.r - c.r) ** 2 + (parsed.g - c.g) ** 2 + (parsed.b - c.b) ** 2
    )
    if (dist < minDist) {
      minDist = dist
      nearest = name
    }
  }

  return { name: nearest, hex: TAILWIND_COLORS[nearest] }
}