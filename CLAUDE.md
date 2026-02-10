# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Matrix-themed landing page that serves as a custom frontend for an n8n chatbot. Plain HTML/CSS/JS with no frameworks, build tools, or dependencies.

## Running Locally

```
vercel dev
```

Requires Vercel CLI and a `.env` file with `N8N_WEBHOOK_URL` set. Alternatively, for static-only testing (no API proxy), temporarily set the full webhook URL in `config.js` and run `python -m http.server`.

## Configuration

- **`config.js`** — Points `CONFIG.N8N_WEBHOOK_URL` to `/api/chat` (the serverless proxy). No secrets in this file.
- **Vercel env var** — `N8N_WEBHOOK_URL` is stored as an encrypted environment variable on Vercel. Never committed to git.

## Architecture

- **config.js** — Global `CONFIG` object read by `chat.js`. Must load first.
- **api/chat.js** — Vercel serverless proxy. Reads `N8N_WEBHOOK_URL` from `process.env`, forwards GET requests to n8n, returns the response. Includes rate limiting (20 req/min per IP), input length validation (1000 chars), method restriction (GET only), and security headers.
- **chat.js** — Self-contained IIFE. Handles session management (UUID in localStorage), API communication via `/api/chat`, and DOM updates. Reads `CONFIG.N8N_WEBHOOK_URL`.
- **matrix.js** — Self-contained IIFE. Canvas-based digital rain animation at ~30fps. Independent of chat logic.
- **style.css** — Matrix terminal theme with CRT scanline overlay (`::after` pseudo-element with `pointer-events: none`), green glow effects, and responsive breakpoints at 768px and 480px.

Script load order in `index.html` matters: `config.js` → `matrix.js` → `chat.js`.

## n8n API Contract

The browser sends GET requests to `/api/chat`, which proxies to the n8n webhook with query parameters:
- `?action=sendMessage&sessionId=<uuid>&chatInput=<text>` — send a message
- `?action=loadPreviousSession&sessionId=<uuid>` — restore prior conversation

Responses use `{ text: "..." }` or `[{ text: "..." }]` format.

## Security

- **Webhook URL** — Server-side only via `process.env`, never in client code or git history
- **XSS prevention** — Bot responses rendered via `textContent` (not `innerHTML`)
- **Rate limiting** — 20 requests/minute per IP on the serverless proxy
- **Input validation** — Action whitelist, required params, 1000-char message limit
- **Method restriction** — Proxy only accepts GET requests
- **Security headers** — `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`

## Key Conventions

- Session ID persisted in `localStorage` under key `matrix_chat_session_id`
- All JS wrapped in IIFEs to avoid global scope pollution (except `CONFIG`)
