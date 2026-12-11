/* agnes-v3.js - AI Assistant Chat Widget (Secure Proxy Version) */
(function(){
  const WIDGET_ID = 'agnes-widget';
  const API_URL = '/agnes-proxy.php';

  function injectStyles(){
    if (document.getElementById('agnes-styles')) return;
    const style = document.createElement('style');
    style.id = 'agnes-styles';
    style.textContent = `
      #${WIDGET_ID} { position: fixed; bottom: 96px; right: 24px; width: 380px; max-width: calc(100vw - 24px); height: 540px; max-height: calc(100vh - 160px); background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); color: white; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; box-shadow: 0 20px 60px rgba(0,0,0,0.5); display: none; overflow: hidden; z-index: 99999; backdrop-filter: blur(20px); flex-direction: column; }
      #${WIDGET_ID}.open { display: flex; }
      #${WIDGET_ID} header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; background: linear-gradient(90deg, #667eea 0%, #764ba2 100%); color: #fff; }
      #${WIDGET_ID} header .title { font-size: 16px; font-weight: 700; letter-spacing: 0.5px; display: flex; align-items: center; gap: 10px; }
      #${WIDGET_ID} header .title .avatar { width: 32px; height: 32px; border-radius: 50%; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 18px; }
      #${WIDGET_ID} header .close { cursor: pointer; background: rgba(255,255,255,0.2); border: none; border-radius: 50%; width: 28px; height: 28px; color: white; font-size: 16px; display: flex; align-items: center; justify-content: center; transition: background 0.2s; }
      #${WIDGET_ID} header .close:hover { background: rgba(255,255,255,0.3); }
      #${WIDGET_ID} .messages { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
      #${WIDGET_ID} .message { max-width: 85%; padding: 12px 16px; border-radius: 16px; line-height: 1.5; font-size: 14px; word-wrap: break-word; }
      #${WIDGET_ID} .message.user { align-self: flex-end; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-bottom-right-radius: 4px; }
      #${WIDGET_ID} .message.assistant { align-self: flex-start; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.1); border-bottom-left-radius: 4px; }
      #${WIDGET_ID} .message.system { align-self: center; background: transparent; color: rgba(255,255,255,0.5); font-size: 12px; }
      #${WIDGET_ID} .inputArea { padding: 16px; border-top: 1px solid rgba(255,255,255,0.1); background: rgba(0,0,0,0.2); display: flex; gap: 10px; }
      #${WIDGET_ID} .inputArea input { flex: 1; border: 1px solid rgba(255,255,255,0.2); border-radius: 25px; padding: 12px 18px; background: rgba(255,255,255,0.05); color: white; font-size: 14px; outline: none; transition: border-color 0.2s; }
      #${WIDGET_ID} .inputArea input:focus { border-color: #667eea; }
      #${WIDGET_ID} .inputArea input::placeholder { color: rgba(255,255,255,0.4); }
      #${WIDGET_ID} .inputArea button { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 50%; width: 44px; height: 44px; font-size: 18px; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; display: flex; align-items: center; justify-content: center; }
      #${WIDGET_ID} .inputArea button:hover { transform: scale(1.05); box-shadow: 0 4px 15px rgba(102,126,234,0.4); }
      #${WIDGET_ID} .inputArea button:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
      #${WIDGET_ID} .typing { display: flex; gap: 4px; padding: 12px 16px; align-self: flex-start; background: rgba(255,255,255,0.1); border-radius: 16px; border-bottom-left-radius: 4px; }
      #${WIDGET_ID} .typing span { width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,0.5); animation: bounce 1.4s infinite; }
      #${WIDGET_ID} .typing span:nth-child(2) { animation-delay: 0.2s; }
      #${WIDGET_ID} .typing span:nth-child(3) { animation-delay: 0.4s; }
      @keyframes bounce { 0%, 80%, 100% { transform: translateY(0); } 40% { transform: translateY(-8px); } }
      #chat-button { position: fixed; bottom: 24px; right: 24px; z-index: 99998; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 50%; width: 60px; height: 60px; font-size: 24px; cursor: pointer; box-shadow: 0 4px 20px rgba(102,126,234,0.4); transition: transform 0.2s, box-shadow 0.2s; display: flex; align-items: center; justify-content: center; }
      #chat-button:hover { transform: scale(1.05); box-shadow: 0 6px 25px rgba(102,126,234,0.5); }
      #chat-button.hidden { display: none; }
      button[aria-label="Open Jacky chat"] { display: none !important; }
    `;
    document.head.appendChild(style);
  }

  function createWidget(){
    if (document.getElementById(WIDGET_ID)) return;
    injectStyles();
    
    const wrap = document.createElement('div');
    wrap.id = WIDGET_ID;
    wrap.innerHTML = `
      <header>
        <div class="title"><span class="avatar">✦</span> Agnes AI Assistant</div>
        <button class="close" type="button" aria-label="Close chat">✕</button>
      </header>
      <div class="messages" role="log" aria-live="polite"></div>
      <div class="inputArea">
        <input type="text" placeholder="Ask me anything..." aria-label="Your message" />
        <button type="button" aria-label="Send">➤</button>
      </div>
    `;
    document.body.appendChild(wrap);

    const messages = wrap.querySelector('.messages');
    const closeBtn = wrap.querySelector('.close');
    const sendBtn = wrap.querySelector('.inputArea button');
    const input = wrap.querySelector('.inputArea input');

    const chatBtn = document.createElement('button');
    chatBtn.id = 'chat-button';
    chatBtn.innerHTML = '💬';
    chatBtn.setAttribute('aria-label', 'Open chat');
    document.body.appendChild(chatBtn);

    closeBtn.addEventListener('click', () => {
      wrap.classList.remove('open');
      chatBtn.classList.remove('hidden');
    });

    chatBtn.addEventListener('click', () => {
      wrap.classList.add('open');
      chatBtn.classList.add('hidden');
      input.focus();
    });

    function doSend() {
      const text = input.value.trim();
      if (!text) return;
      
      addMessage(text, 'user');
      input.value = '';
      sendBtn.disabled = true;
      
      const typing = document.createElement('div');
      typing.className = 'typing';
      typing.innerHTML = '<span></span><span></span><span></span>';
      messages.appendChild(typing);
      messages.scrollTop = messages.scrollHeight;

      const systemPrompt = `IMPORTANT: You are Agnes, the AI assistant for CCN Cleaning Services LLC, a professional cleaning company in Tampa Bay, Florida. NEVER say you are an AI language model or that you don't offer services. You represent CCN Cleaning.

Company Info:
- Services: Residential cleaning, commercial cleaning, medical office cleaning, post-construction cleanup, janitorial services, industrial cleaning, retail store cleaning
- Service areas: Tampa, St. Petersburg, Clearwater, Brandon, Pinellas Park, Seminole, Pasco County, Hillsborough County
- Phone: (813) 219-1920
- Email: ccnscleaning@gmail.com
- Hours: Mon-Fri 8AM-6PM
- Established: 2017
- Fully insured and bonded

Always respond as Agnes from CCN Cleaning. Be helpful, friendly, and encourage customers to call or book.`;

      fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'agnes-2.5-flash',
          messages: [
            { role: 'system', content: systemPrompt },
            ...window.agnesHistory || [],
            { role: 'user', content: text }
          ],
          temperature: 0.7,
          max_tokens: 500
        })
      })
      .then(res => res.json())
      .then(data => {
        typing.remove();
        if (data.choices && data.choices[0]) {
          const reply = data.choices[0].message.content;
          addMessage(reply, 'assistant');
          if (!window.agnesHistory) window.agnesHistory = [];
          window.agnesHistory.push({ role: 'user', content: text });
          window.agnesHistory.push({ role: 'assistant', content: reply });
          if (window.agnesHistory.length > 20) {
            window.agnesHistory = window.agnesHistory.slice(-20);
          }
        } else if (data.error) {
          addMessage(`Error: ${data.error.message || 'Failed to get response'}`, 'system');
        } else if (data.reply) {
          addMessage(data.reply, 'assistant');
          if (!window.agnesHistory) window.agnesHistory = [];
          window.agnesHistory.push({ role: 'user', content: text });
          window.agnesHistory.push({ role: 'assistant', content: data.reply });
        }
      })
      .catch(err => {
        typing.remove();
        console.error('Chat error:', err);
        addMessage('Sorry, I\'m having trouble connecting. Please try again or call us at (813) 219-1920.', 'system');
      })
      .finally(() => {
        sendBtn.disabled = false;
        input.focus();
      });
    }

    function addMessage(text, type) {
      const msg = document.createElement('div');
      msg.className = `message ${type}`;
      msg.textContent = text;
      messages.appendChild(msg);
      messages.scrollTop = messages.scrollHeight;
    }

    sendBtn.addEventListener('click', doSend);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') doSend();
    });

    setTimeout(() => {
      addMessage('Hello! I\'m Agnes, your AI assistant for CCN Cleaning Services. How can I help you today?', 'assistant');
    }, 500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
})();
