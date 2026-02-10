// api/chat.js — Vercel serverless proxy for n8n webhook
// Keeps the n8n webhook URL secret on the server side.

export default async function handler(req, res) {
  const { action, sessionId, chatInput } = req.query;

  if (!action || !sessionId) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  if (action !== 'sendMessage' && action !== 'loadPreviousSession') {
    return res.status(400).json({ error: 'Invalid action' });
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
