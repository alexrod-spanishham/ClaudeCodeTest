// chat.js — Chat logic and n8n webhook integration
(function () {
  const messagesEl = document.getElementById('chat-messages');
  const inputEl = document.getElementById('chat-input');
  const sendBtn = document.getElementById('send-btn');

  let isLoading = false;

  // ── Session management ──
  function getSessionId() {
    let sessionId = localStorage.getItem('matrix_chat_session_id');
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      localStorage.setItem('matrix_chat_session_id', sessionId);
    }
    return sessionId;
  }

  // ── DOM helpers ──
  function appendMessage(text, sender) {
    const el = document.createElement('div');
    el.classList.add('message', sender);
    el.textContent = text;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function showTypingIndicator() {
    const el = document.createElement('div');
    el.classList.add('typing-indicator');
    for (let i = 0; i < 3; i++) {
      el.appendChild(document.createElement('span'));
    }
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return el;
  }

  function setLoading(loading) {
    isLoading = loading;
    inputEl.disabled = loading;
    sendBtn.disabled = loading;
    sendBtn.textContent = loading ? '...' : 'Send';
  }

  // ── API calls ──
  async function loadPreviousSession() {
    try {
      const params = new URLSearchParams({
        action: 'loadPreviousSession',
        sessionId: getSessionId(),
      });
      const response = await fetch(CONFIG.N8N_WEBHOOK_URL + '?' + params);
      const data = await response.json();
      // Display previous messages if the workflow returns them
      if (Array.isArray(data)) {
        data.forEach(function (item) {
          if (item.text) appendMessage(item.text, 'bot');
        });
      } else if (data && data.text) {
        appendMessage(data.text, 'bot');
      }
    } catch (err) {
      // Non-fatal — user can still chat
      console.warn('Could not load previous session:', err);
    }
  }

  async function sendMessage() {
    const text = inputEl.value.trim();
    if (!text || isLoading) return;

    inputEl.value = '';
    appendMessage(text, 'user');

    const typingEl = showTypingIndicator();
    setLoading(true);

    try {
      const params = new URLSearchParams({
        action: 'sendMessage',
        sessionId: getSessionId(),
        chatInput: text,
      });
      const response = await fetch(CONFIG.N8N_WEBHOOK_URL + '?' + params);

      const data = await response.json();
      typingEl.remove();

      let output = '';
      if (Array.isArray(data)) {
        output = data.map(function (item) { return item.text; }).join('\n');
      } else if (data && data.text) {
        output = data.text;
      } else {
        output = '[No response received]';
      }

      appendMessage(output, 'bot');
    } catch (err) {
      typingEl.remove();
      appendMessage('> CONNECTION ERROR: ' + err.message, 'bot');
    } finally {
      setLoading(false);
      inputEl.focus();
    }
  }

  // ── Event listeners ──
  sendBtn.addEventListener('click', sendMessage);

  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.isComposing) {
      sendMessage();
    }
  });

  // Scroll to bottom when mobile keyboard opens
  inputEl.addEventListener('focus', function () {
    setTimeout(function () {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }, 300);
  });

  // ── Init ──
  inputEl.focus();
  loadPreviousSession();
})();
