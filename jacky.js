/* jacky.js - lightweight chat UI that talks to chat.php */
(function(){
  const WIDGET_ID = 'jacky-widget';
  const STORAGE_KEY = 'jacky_history_v1';

  function injectStyles(){
    if (document.getElementById('jacky-styles')) return;
    const style = document.createElement('style');
    style.id = 'jacky-styles';
    style.textContent = `
      #${WIDGET_ID} { position: fixed; bottom: 96px; right: 24px; width: 360px; max-width: calc(100vw - 24px); height: 520px; max-height: calc(100vh - 160px); background: #111827ee; color: white; border: 1px solid #374151; border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,.4); display: none; overflow: hidden; z-index: 99999; backdrop-filter: blur(8px); }
      #${WIDGET_ID}.open { display: flex; flex-direction: column; }
      #${WIDGET_ID} header { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; background: linear-gradient(90deg, #7c3aed, #ec4899, #f59e0b); color: #fff; font-weight: 700; }
      #${WIDGET_ID} header .title { font-size: 14px; letter-spacing: .3px; }
      #${WIDGET_ID} header .close { cursor: pointer; background: #00000033; border: 1px solid #ffffff55; border-radius: 999px; padding: 2px 8px; font-size: 12px; }
      #${WIDGET_ID} .messages { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 10px; }
      #${WIDGET_ID} .bubble { padding: 10px 12px; border-radius: 12px; max-width: 85%; line-height: 1.35; white-space: pre-wrap; }
      #${WIDGET_ID} .user { align-self: flex-end; background: #374151; }
      #${WIDGET_ID} .bot { align-self: flex-start; background: #1f2937; border: 1px solid #374151; }
      #${WIDGET_ID} .inputRow { display: flex; gap: 8px; padding: 10px; border-top: 1px solid #374151; background: #0b1020ee; }
      #${WIDGET_ID} .inputRow input { flex: 1; border: 1px solid #374151; border-radius: 12px; padding: 10px 12px; background: #0f172a; color: #e5e7eb; }
      #${WIDGET_ID} .inputRow button { background: #7c3aed; color: white; border: 0; border-radius: 12px; padding: 10px 14px; font-weight: 600; cursor: pointer; }
      #${WIDGET_ID} .inputRow button:disabled { opacity: .6; cursor: not-allowed; }
    `;
    document.head.appendChild(style);
  }

  function createWidget(){
    if (document.getElementById(WIDGET_ID)) return;
    const wrap = document.createElement('div');
    wrap.id = WIDGET_ID;
    wrap.innerHTML = `
      <header>
        <div class="title">Chat with Jacky</div>
        <button class="close" type="button" aria-label="Close chat">Close</button>
      </header>
      <div class="messages" role="log" aria-live="polite"></div>
      <div class="inputRow">
        <input type="text" placeholder="Type your message…" aria-label="Your message" />
        <button type="button">Send</button>
      </div>
    `;
    document.body.appendChild(wrap);

    const closeBtn = wrap.querySelector('button.close');
    const sendBtn = wrap.querySelector('.inputRow button');
    const input = wrap.querySelector('.inputRow input');

    closeBtn.addEventListener('click', () => wrap.classList.remove('open'));
    sendBtn.addEventListener('click', () => doSend());
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSend(); });

    function append(role, text){
      const msg = document.createElement('div');
      msg.className = `bubble ${role === 'user' ? 'user' : 'bot'}`;
      msg.textContent = text;
      wrap.querySelector('.messages').appendChild(msg);
      wrap.querySelector('.messages').scrollTop = wrap.querySelector('.messages').scrollHeight;
    }

    function loadHistory(){
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch(e) { return []; }
    }
    function saveHistory(h){
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(h.slice(-40))); } catch(e) {}
    }

    let history = loadHistory();
    if (history.length === 0) {
      append('bot', 'Hi! I\'m Jacky from CC&N\'s Cleaning. How can I help you today?');
    } else {
      for (const h of history) append(h.role, h.content);
    }

    async function doSend(){
      const text = (input.value || '').trim();
      if (!text) return;
      input.value = '';
      append('user', text);
      history.push({ role: 'user', content: text });
      saveHistory(history);

      try {
        sendBtn.disabled = true;
        const resp = await fetch('/chat.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: [
            { role: 'system', content: "You are Jacky, a friendly assistant for CC&N's Cleaning. Keep replies short and helpful. If appropriate, invite them to request a free quote at /booking.html or call (813) 219-1920." },
            ...history
          ] })
        });
        if (!resp.ok) {
          const t = await resp.text();
          throw new Error(`Server error: ${resp.status} ${t}`);
        }
        const data = await resp.json();
        const reply = data.reply || 'Sorry, I could not get a response right now.';
        append('bot', reply);
        history.push({ role: 'assistant', content: reply });
        saveHistory(history);
      } catch (e) {
        append('bot', 'Oops, there was a problem reaching the assistant. Please try again in a moment.');
      } finally {
        sendBtn.disabled = false;
      }
    }
  }

  function attachLauncher(){
    const btn = document.querySelector("button[aria-label='Open Jacky chat']");
    if (!btn) return;
    btn.addEventListener('click', () => {
      injectStyles();
      createWidget();
      const w = document.getElementById(WIDGET_ID);
      if (w) w.classList.add('open');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachLauncher, { once: true });
  } else {
    attachLauncher();
  }
})();