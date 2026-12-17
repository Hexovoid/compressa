# COMPRESSA

[![Live Demo](https://img.shields.io/badge/Live%20Demo-compressa--cyan.vercel.app-2563eb?style=for-the-badge&logo=vercel&logoColor=white)](https://compressa-cyan.vercel.app)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20Client--Side-10b981?style=for-the-badge)](https://compressa-cyan.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-slate?style=for-the-badge)](LICENSE)

**[Open Live App &rarr;](https://compressa-cyan.vercel.app)**

**Optimize Smarter. Stay Private.**

COMPRESSA is a fast, 100% client-side image and SVG optimization tool built for privacy and mobile-first workflows. All compression, resizing, metadata stripping, and vector minification happen directly inside your browser — your files never leave your device.

## Key Features

- **Smart Compression:** Adjust quality smoothly with presets (Compact, Balanced, High) and convert between Original, WebP, JPEG, and PNG.
- **Target KB Mode:** Hit strict file-size limits (20 KB, 50 KB, 100 KB, 250 KB, or custom KB) using binary-search quality tuning with automatic proportional dimension fallback.
- **Custom Image Resizer:** Resize by exact pixel dimensions with optional aspect ratio lock and quick presets (50% Scale, Full HD, Square, ID / Square).
- **Batch Processing & ZIP Export:** Optimize up to 15 images at once with a live progress bar, cancellation support, and one-tap ZIP download powered by JSZip.
- **Privacy Shield (EXIF & GPS Stripping):** Automatically removes EXIF and GPS metadata during Canvas rendering and verifies the output with a zero-dependency binary JPEG parser.
- **SVG Optimizer & Sanitizer:** Minifies SVG code, rounds coordinate precision, strips comments and editor metadata, and removes script tags and inline event handlers.
- **Before / After Compare:** Inspect visual quality side-by-side before downloading.
- **Dark & Light Mode:** Clean, responsive interface optimized for both mobile and desktop screens.

## Tech Stack

- **Framework:** [Preact](https://preactjs.com/) + TypeScript
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Icons:** [Lucide Preact](https://lucide.dev/)
- **Bundling:** [JSZip](https://stuk.github.io/jszip/)

## Local Development

```bash
git clone https://github.com/Hexovoid/compressa.git
cd compressa
npm install
npm run dev
npm run build
```

## Privacy

COMPRESSA has no backend server and does not upload, store, or track your images. Every operation runs locally using native browser APIs (HTMLCanvasElement, DataView, TextEncoder, and Blob).

## License

MIT © 2026 [Hexovoid](https://github.com/Hexovoid)