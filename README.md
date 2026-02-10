# Matrix Terminal

A Matrix-themed chat interface that connects to an n8n chatbot via a secure serverless proxy.

## Live Demo

[matrix-terminal-alex-rodriguezs-projects-b292806b.vercel.app](https://matrix-terminal-alex-rodriguezs-projects-b292806b.vercel.app)

## Architecture

Plain HTML/CSS/JS with no frameworks, build tools, or dependencies. A Vercel serverless function proxies chat requests to keep the n8n webhook URL secret.

```
Browser  →  /api/chat (Vercel serverless)  →  n8n webhook
```

| File | Purpose |
|------|---------|
| `index.html` | Page structure — loads scripts in order: `config.js` → `matrix.js` → `chat.js` |
| `config.js` | Global `CONFIG` object pointing to `/api/chat` |
| `chat.js` | Session management (UUID in localStorage), chat UI, and API communication |
| `matrix.js` | Canvas-based digital rain animation at ~30fps |
| `style.css` | Matrix terminal theme with CRT scanline overlay and responsive breakpoints |
| `api/chat.js` | Vercel serverless proxy — reads `N8N_WEBHOOK_URL` from environment variable |

## Local Development

```bash
# Option A: Vercel CLI (recommended — runs serverless functions locally)
vercel dev

# Option B: Static server (no API proxy — set full webhook URL in config.js temporarily)
python -m http.server 8000
```

## Deployment

Hosted on Vercel with automatic deploys from `main`. The n8n webhook URL is stored as an encrypted environment variable (`N8N_WEBHOOK_URL`) and never appears in client-side code.

To deploy your own:

1. Fork this repo
2. Import into [Vercel](https://vercel.com)
3. Add `N8N_WEBHOOK_URL` as an environment variable with your n8n webhook URL
4. Deploy
