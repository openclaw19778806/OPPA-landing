/**
 * OPPA AI 客服機器人 Widget v1.0
 * 嵌入方式：在 </body> 前加入
 * <script src="chatbot-widget.js"></script>
 */

(function () {
  // ── 設定區 ──────────────────────────────────────────────
  const CONFIG = {
    apiEndpoint: "https://oppa-chatbot-api.your-domain.com/chat", // 替換為你的後端 URL
    botName: "OPPA 助理",
    welcomeMessage: "您好！我是 OPPA AI 客服助理 👋\n有任何關於 OPPA 的問題，歡迎直接詢問！",
    themeColor: "#2563EB",
    position: "bottom-right",
  };
  // ────────────────────────────────────────────────────────

  // 注入 CSS
  const style = document.createElement("style");
  style.textContent = `
    #oppa-chat-btn {
      position: fixed;
      bottom: 28px;
      right: 28px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: ${CONFIG.themeColor};
      color: #fff;
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 16px rgba(37,99,235,0.4);
      font-size: 26px;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9998;
      transition: transform 0.2s;
    }
    #oppa-chat-btn:hover { transform: scale(1.08); }

    #oppa-chat-box {
      position: fixed;
      bottom: 100px;
      right: 28px;
      width: 360px;
      max-height: 520px;
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 8px 40px rgba(0,0,0,0.18);
      display: flex;
      flex-direction: column;
      z-index: 9999;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 14px;
      opacity: 0;
      transform: translateY(20px) scale(0.97);
      pointer-events: none;
      transition: opacity 0.2s, transform 0.2s;
    }
    #oppa-chat-box.open {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: all;
    }

    #oppa-header {
      background: ${CONFIG.themeColor};
      color: #fff;
      padding: 14px 18px;
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 600;
      font-size: 15px;
    }
    #oppa-header .avatar {
      width: 34px; height: 34px;
      border-radius: 50%;
      background: rgba(255,255,255,0.25);
      display: flex; align-items: center; justify-content: center;
      font-size: 18px;
    }
    #oppa-header .close-btn {
      margin-left: auto;
      background: none;
      border: none;
      color: #fff;
      cursor: pointer;
      font-size: 20px;
      line-height: 1;
      opacity: 0.8;
    }
    #oppa-header .close-btn:hover { opacity: 1; }

    #oppa-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: #f8fafc;
    }

    .oppa-msg {
      max-width: 82%;
      padding: 10px 14px;
      border-radius: 14px;
      line-height: 1.55;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .oppa-msg.bot {
      background: #fff;
      color: #1e293b;
      border-radius: 4px 14px 14px 14px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.08);
      align-self: flex-start;
    }
    .oppa-msg.user {
      background: ${CONFIG.themeColor};
      color: #fff;
      border-radius: 14px 14px 4px 14px;
      align-self: flex-end;
    }
    .oppa-msg.typing {
      background: #fff;
      color: #94a3b8;
      align-self: flex-start;
      border-radius: 4px 14px 14px 14px;
      box-shadow: 0 1px 4px rgba(0,0,0,0.08);
    }

    #oppa-quick-replies {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 0 16px 10px;
      background: #f8fafc;
    }
    .oppa-quick-btn {
      padding: 5px 12px;
      border: 1.5px solid ${CONFIG.themeColor};
      background: #fff;
      color: ${CONFIG.themeColor};
      border-radius: 20px;
      cursor: pointer;
      font-size: 12px;
      white-space: nowrap;
      transition: all 0.15s;
    }
    .oppa-quick-btn:hover {
      background: ${CONFIG.themeColor};
      color: #fff;
    }

    #oppa-input-area {
      display: flex;
      padding: 12px 14px;
      border-top: 1px solid #e2e8f0;
      background: #fff;
      gap: 8px;
    }
    #oppa-input {
      flex: 1;
      border: 1.5px solid #e2e8f0;
      border-radius: 22px;
      padding: 9px 16px;
      outline: none;
      font-size: 14px;
      resize: none;
      font-family: inherit;
      transition: border-color 0.15s;
    }
    #oppa-input:focus { border-color: ${CONFIG.themeColor}; }
    #oppa-send-btn {
      width: 40px; height: 40px;
      border-radius: 50%;
      background: ${CONFIG.themeColor};
      color: #fff;
      border: none;
      cursor: pointer;
      font-size: 18px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      transition: background 0.15s;
    }
    #oppa-send-btn:hover { background: #1d4ed8; }
    #oppa-send-btn:disabled { background: #94a3b8; cursor: not-allowed; }

    @media (max-width: 420px) {
      #oppa-chat-box { width: calc(100vw - 24px); right: 12px; bottom: 90px; }
    }
  `;
  document.head.appendChild(style);

  // 建立 DOM
  const btn = document.createElement("button");
  btn.id = "oppa-chat-btn";
  btn.innerHTML = "💬";
  btn.title = "詢問 OPPA 客服";

  const box = document.createElement("div");
  box.id = "oppa-chat-box";
  box.innerHTML = `
    <div id="oppa-header">
      <div class="avatar">🤖</div>
      <span>${CONFIG.botName}</span>
      <button class="close-btn" id="oppa-close">✕</button>
    </div>
    <div id="oppa-messages"></div>
    <div id="oppa-quick-replies">
      <button class="oppa-quick-btn">方案價格？</button>
      <button class="oppa-quick-btn">資料安全嗎？</button>
      <button class="oppa-quick-btn">如何試用？</button>
      <button class="oppa-quick-btn">支援哪些語言？</button>
    </div>
    <div id="oppa-input-area">
      <input id="oppa-input" placeholder="輸入您的問題…" maxlength="400" />
      <button id="oppa-send-btn">➤</button>
    </div>
  `;

  document.body.appendChild(btn);
  document.body.appendChild(box);

  // 對話歷史
  let history = [];
  let isOpen = false;
  let isWaiting = false;

  const messagesEl = document.getElementById("oppa-messages");
  const inputEl = document.getElementById("oppa-input");
  const sendBtn = document.getElementById("oppa-send-btn");
  const quickReplies = document.querySelectorAll(".oppa-quick-btn");

  function addMessage(text, role) {
    const el = document.createElement("div");
    el.className = `oppa-msg ${role}`;
    el.textContent = text;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return el;
  }

  function showTyping() {
    const el = document.createElement("div");
    el.className = "oppa-msg typing";
    el.id = "oppa-typing";
    el.textContent = "OPPA 助理正在輸入…";
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function removeTyping() {
    const el = document.getElementById("oppa-typing");
    if (el) el.remove();
  }

  async function sendMessage(text) {
    if (!text.trim() || isWaiting) return;
    isWaiting = true;
    sendBtn.disabled = true;

    addMessage(text, "user");
    history.push({ role: "user", content: text });
    inputEl.value = "";

    showTyping();

    try {
      const res = await fetch(CONFIG.apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const data = await res.json();
      removeTyping();
      const reply = data.reply || "抱歉，目前服務忙碌中，請稍後再試或電洽 07-2345-6789。";
      addMessage(reply, "bot");
      history.push({ role: "assistant", content: reply });
    } catch (e) {
      removeTyping();
      addMessage("連線異常，請稍後再試，或直接致電 07-2345-6789 洽詢。", "bot");
    }

    isWaiting = false;
    sendBtn.disabled = false;
    inputEl.focus();
  }

  // 事件綁定
  btn.addEventListener("click", () => {
    isOpen = !isOpen;
    box.classList.toggle("open", isOpen);
    btn.innerHTML = isOpen ? "✕" : "💬";
    if (isOpen && history.length === 0) {
      addMessage(CONFIG.welcomeMessage, "bot");
    }
    if (isOpen) inputEl.focus();
  });

  document.getElementById("oppa-close").addEventListener("click", () => {
    isOpen = false;
    box.classList.remove("open");
    btn.innerHTML = "💬";
  });

  sendBtn.addEventListener("click", () => sendMessage(inputEl.value));
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputEl.value);
    }
  });

  quickReplies.forEach((qb) => {
    qb.addEventListener("click", () => sendMessage(qb.textContent));
  });
})();
