// api/chat.js — Vercel serverless proxy for n8n webhook
// Keeps the n8n webhook URL secret on the server side.

// ── Rate limiting (per warm instance) ──
const rateMap = new Map();
const RATE_LIMIT = 20;       // max requests per window
const RATE_WINDOW_MS = 60000; // 1 minute
const MAX_INPUT_LENGTH = 1000;

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateMap.get(ip);

  if (!entry || now - entry.start > RATE_WINDOW_MS) {
    rateMap.set(ip, { start: now, count: 1 });
    return false;
  }

  entry.count++;
  return entry.count > RATE_LIMIT;
}

function setSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

export default async function handler(req, res) {
  setSecurityHeaders(res);

  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Rate limit by IP
  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Too many requests. Try again later.' });
  }

  const { action, sessionId, chatInput } = req.query;

  if (!action || !sessionId) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  if (action !== 'sendMessage' && action !== 'loadPreviousSession') {
    return res.status(400).json({ error: 'Invalid action' });
  }

  // Validate input length
  if (chatInput && chatInput.length > MAX_INPUT_LENGTH) {
    return res.status(400).json({ error: 'Message too long' });
  }

  const n8nUrl = process.env.N8N_WEBHOOK_URL;
  if (!n8nUrl) {
    return res.status(500).json({ error: 'Webhook URL not configured' });
  }

  const params = new URLSearchParams({ action, sessionId });
  if (chatInput) params.set('chatInput', chatInput);

  try {
    const n8nRes = await fetch(n8nUrl + '?' + params);
    const data = await n8nRes.text();
    res.setHeader('Content-Type', 'application/json');
    res.status(n8nRes.status).send(data);
  } catch (err) {
    res.status(502).json({ error: 'Upstream request failed' });
  }
}
