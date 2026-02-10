# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Matrix-themed landing page that serves as a custom frontend for an n8n chatbot. Plain HTML/CSS/JS with no frameworks, build tools, or dependencies.

## Running Locally

Serve via any static HTTP server (required to avoid CORS issues with `file://`):
```
npx serve .
```
or
```
python -m http.server
```

## Configuration

Edit `config.js` to set the n8n webhook URL. This is the only file that needs to change for deployment.

## Architecture

- **config.js** — Global `CONFIG` object read by `chat.js`. Must load first.
- **matrix.js** — Self-contained IIFE. Canvas-based digital rain animation at ~30fps. Independent of chat logic.
- **chat.js** — Self-contained IIFE. Handles session management (UUID in localStorage), n8n webhook communication, and DOM updates. Reads `CONFIG.N8N_WEBHOOK_URL`.
- **style.css** — Matrix terminal theme with CRT scanline overlay (`::after` pseudo-element with `pointer-events: none`), green glow effects, and responsive breakpoints at 768px and 480px.

Script load order in `index.html` matters: `config.js` → `matrix.js` → `chat.js`.

## n8n API Contract

Messages POST to the webhook URL with:
- `{ action: "sendMessage", sessionId, chatInput }` — send a message
- `{ action: "loadPreviousSession", sessionId }` — restore prior conversation

Responses use `{ output: "..." }` or `[{ output: "..." }]` format.

## Key Conventions

- Bot responses rendered via `textContent` (not `innerHTML`) to prevent XSS
- Session ID persisted in `localStorage` under key `matrix_chat_session_id`
- All JS wrapped in IIFEs to avoid global scope pollution (except `CONFIG`)
