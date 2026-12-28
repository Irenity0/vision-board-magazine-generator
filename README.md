# Atelier — Vision Board Magazine Studio

Turn a guided journal and your own photographs into a personal magazine, then export it as a PDF.
Everything runs in the browser. There is no server, account or AI, and nothing leaves the device.

## Run

Needs Node 20.19+. On this machine Node lives in `~/.local/opt/node`:

```bash
env PATH="$HOME/.local/opt/node/bin:$PATH" npm run dev
```

Then open http://localhost:5173. Other scripts: `npm test`, `npm run build`, `npm run preview`.
A static host must serve `index.html` for unknown paths, because routing uses the History API.

## Architecture

React, TypeScript, Vite, zustand, IndexedDB (`idb`), `html-to-image` + `jsPDF`.

| Folder | What it owns |
| --- | --- |
| `src/questionnaire` | The 30 chapters as data, field components, progress |
| `src/aesthetics` | Presets, theme resolution, self-hosted fonts |
| `src/uploads` | Validation, downscaling, drop zone, image picker |
| `src/magazine` | `generate.ts` (answers → `Page[]`), scaled page view, demo content |
| `src/templates` | Page layouts, drawn at true A4 size (794 × 1123 px) |
| `src/editor` | Studio: page rail, canvas, inspector |
| `src/export` | PDF and PNG capture |
| `src/storage` | IndexedDB access and the autosaving store |

`Page` (in `src/types.ts`) is the contract between the generator, templates, editor and export.
Every layout reads the same content fields, so switching layouts never loses text. Accounts or
cloud sync would replace `src/storage/db.ts`; an AI assistant would only need to produce `Page[]`.

## PDF export

- **Export → Download** captures each page as an image (A4, about 230 dpi at High). Text is not selectable.
- **Export → print edition** uses the browser's "Save as PDF" for vector, selectable text.

## Limits of this version

- One magazine per browser. Clearing site data erases it.
- Fonts include Latin and Latin Extended only; other scripts fall back to system fonts.
- Tested in Chrome. Firefox and Safari are untested.
