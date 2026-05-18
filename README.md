# Dev Tools

A free, open-source, browser-based developer tools suite. 100% client-side, no tracking, no ads.

## Tools

| Tool | Route | Description |
|------|-------|-------------|
| JSON Formatter | `/json` | Pretty print, minify, validate JSON |
| Regex Tester | `/regex` | Test regex with live match highlighting |
| JWT Decoder | `/jwt` | Decode JWT tokens, inspect claims |
| Base64 | `/base64` | Encode/decode Base64 strings |
| URL Encoder | `/url` | Encode/decode URLs |
| Hash Generator | `/hash` | SHA-256, SHA-512 hashes |
| UUID Generator | `/uuid` | Generate UUID v4 and v7 |
| Color Converter | `/color` | Convert HEX, RGB, HSL, find Tailwind colors |
| Timestamp | `/timestamp` | Convert Unix timestamps and dates |
| Diff Checker | `/diff` | Compare text differences |

## Quick Start

```bash
# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Serve static files
npx serve dist/ -p 3000
```

## Docker

```bash
# Build and run
docker compose up --build -d

# Access at http://localhost:3000
```

## Tech Stack

- **Vite 6** + **React 19** + **TypeScript**
- **Tailwind CSS v4** (dark mode default)
- **React Router v7** (client-side routing)
- Zero runtime dependencies beyond react-router
- All processing happens in the browser — no data leaves your machine

## License

MIT