// matrix.js — Canvas-based Matrix digital rain animation
(function () {
  const canvas = document.getElementById('matrix-canvas');
  const ctx = canvas.getContext('2d');

  const FONT_SIZE = 15;
  const FRAME_INTERVAL = 33; // ~30fps
  const CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789@#$%^&*()アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';

  let columns;
  let drops;
  let lastFrameTime = 0;
  let frameCount = 0;

  function init() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    columns = Math.floor(canvas.width / FONT_SIZE);
    drops = new Array(columns);
    for (let i = 0; i < columns; i++) {
      drops[i] = Math.floor(Math.random() * -canvas.height / FONT_SIZE);
    }
  }

  function draw(timestamp) {
    requestAnimationFrame(draw);

    if (timestamp - lastFrameTime < FRAME_INTERVAL) return;
    lastFrameTime = timestamp;
    frameCount++;

    // Periodic full-clear to prevent ghost artifacts
    if (frameCount % 500 === 0) {
      ctx.fillStyle = 'rgba(0, 0, 0, 1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.font = FONT_SIZE + 'px monospace';

    for (let i = 0; i < columns; i++) {
      const char = CHARS[Math.floor(Math.random() * CHARS.length)];
      const x = i * FONT_SIZE;
      const y = drops[i] * FONT_SIZE;

      // Bright lead character
      ctx.fillStyle = '#afa';
      ctx.fillText(char, x, y);

      // Dimmer trail character one step behind
      if (drops[i] > 0) {
        const trailChar = CHARS[Math.floor(Math.random() * CHARS.length)];
        ctx.fillStyle = '#0f0';
        ctx.fillText(trailChar, x, (drops[i] - 1) * FONT_SIZE);
      }

      if (y > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }

      drops[i]++;
    }
  }

  // Debounced resize handler
  let resizeTimeout;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(init, 100);
  });

  init();
  requestAnimationFrame(draw);
})();
