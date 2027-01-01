<div align="center">

# ROSTAREEF.AI

**Done-for-you AI that answers calls, chats and ads, follows up, and books visits — with one simple lead list.**

</div>

Rostareef AI is a lead-response and follow-up assistant for small and growing businesses. It handles the first contact and the follow-up so that fewer leads go cold and more visits get booked, while the owner stays focused on closing.

## What it does

- **Answers inbound leads on every channel** — Google/Meta ads, social comments, website and form enquiries, voice calls, and WhatsApp.
- **Replies instantly and books visits** — conversational responses, requirement questions, and scheduling of the next step.
- **Keeps one lead list** — enquiries arrive in a single place with clear next actions, instead of scattered inboxes and spreadsheets.
- **Works with your existing stack** — a custom, theme-based website plus a unified AI dashboard; you can keep ownership of your domain and hosting.

The public site markets five capability areas: instant replies on calls, chats and ads; one simple lead list; fast, mobile-friendly websites; voice and chat booking; and setup, AI ads and managed care. The service list includes AI ads, custom theme-based websites, an AI receptionist, an AI sales caller, and custom AI automation.

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 19 + TypeScript, Vite 8 |
| Styling | Tailwind CSS 4 |
| Icons | `lucide-react` |
| Backend | Express 4 (`server.ts`) |
| AI | Google Gemini via `@google/genai` (`gemini-2.5-flash`) |
| Runtime | Node.js with `tsx` |

## Project structure

```
.
├── index.html            # Entry HTML, metadata and font/preconnect setup
├── server.ts             # Express server: /api/generate + static/prod serving
├── vite.config.ts        # Vite, React, Tailwind and asset copy config
├── tsconfig.json         # TypeScript config (no emit)
├── metadata.json         # AI Studio project metadata
├── public/               # Static assets (logo, presentation video)
├── src/
│   ├── App.tsx           # Main landing page, pricing, lead and quote flows
│   ├── QuoteModal.tsx    # Quote request modal (email / clipboard)
│   └── *.css             # Global, workforce, offer and pricing styles
└── dist/                 # Production build output (generated)
```

## Requirements

- Node.js 20 or later (the project uses ES modules and native TypeScript execution via `tsx`)
- A Google Gemini API key for AI features

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Start the development server
npm run dev
```

The app is served at `http://127.0.0.1:3000` by default. Override the port with the `PORT` environment variable.

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | For `/api/generate` | Google Gemini API key. `VITE_GEMINI_API_KEY` is also accepted. |
| `PORT` | No | HTTP port for the server (default `3000`). |
| `DISABLE_HMR` | No | Set to `true` to disable hot module replacement and file watching. |
| `VITE_PRESENTATION_VIDEO_URL` | No | URL for the demo/presentation video; falls back to `/launch.mp4`. |
| `VITE_PRESENTATION_VIDEO_POSTER` | No | Poster image for the presentation video; falls back to the logo. |
| `VITE_QUOTE_ENDPOINT` | No | URL that quote requests are POSTed to in addition to opening the mail client. |

`APP_URL` is documented in `.env.example` for deployment/OAuth-style use but is not read by the current server code. Copy `.env.example` to `.env` and fill in the values you need; `.env` files are ignored by git.

## Available scripts

| Script | Command | Description |
| --- | --- | --- |
| `dev` | `tsx server.ts` | Start the dev server with the Vite dev middleware |
| `build` | `vite build` | Production build to `dist/` |
| `start` | `node --import tsx/esm server.ts` | Run the built/static server in production mode |
| `preview` | `vite preview` | Preview the production build |
| `lint` | `tsc --noEmit` | Type-check the project |
| `clean` | `rm -rf dist server.js` | Remove build output |

### Production build

```bash
npm run build
npm start
```

In production the server serves the contents of `dist/` and falls back to `dist/index.html` for client-side routes. The same `/api/generate` endpoint is available in both modes.

## AI endpoint

`POST /api/generate` accepts a JSON body:

```json
{
  "prompt": "Write a short follow-up message for this lead.",
  "systemInstruction": "Optional custom instruction"
}
```

It returns `{ "text": "..." }` on success and a JSON error with a non-200 status on failure. If no Gemini key is configured, the endpoint responds `500` with `Gemini API key not configured on server`.

Note that this endpoint is not currently called from the client bundle; quote requests are handled with `mailto:` links and, if configured, a background POST to `VITE_QUOTE_ENDPOINT`.

## Quote and lead flows

- **Demo request** — the consultation form collects name, WhatsApp/phone and company. Submitting shows a confirmation state (it does not send data to a backend).
- **Quote request** — the pricing cards open a modal with a generated quote ID, plan, currency and client/usage details. "Send Quote via Email" opens the visitor's mail client to `saadmkadakol786@gmail.com`; "Copy Quote" puts the quote text on the clipboard. When `VITE_QUOTE_ENDPOINT` is set, the quote is also POSTed to that endpoint in the background.

## Deployment

Any Node.js-capable host works, for example a container or a VPS:

```bash
npm ci
npm run build
NODE_ENV=production PORT=3000 npm start
```

Set `GEMINI_API_KEY` in the host's secret store. Serve the app over HTTPS and keep the API key server-side only; do not expose it in client bundle variables such as `VITE_*`. The Express server binds to `127.0.0.1`, so put it behind a reverse proxy or adjust the bind address if the process must accept connections directly from outside the host.

## Notes and limitations

- The demo form only shows a confirmation message; it does not deliver the lead anywhere until a backend or email integration is added.
- The `/api/generate` endpoint exists but is unused by the current frontend.
- Pricing values, contact email, and service copy live in the component source (`src/App.tsx`, `src/QuoteModal.tsx`). Update them there if plans or contacts change.
- `dist/` is generated and git-ignored; rebuild after changes rather than editing it directly.

## License

No license file is included. Add one before distributing the project publicly.